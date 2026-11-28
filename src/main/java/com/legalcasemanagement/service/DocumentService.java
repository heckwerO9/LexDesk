package com.legalcasemanagement.service;

import com.legalcasemanagement.entity.Case;
import com.legalcasemanagement.entity.Document;
import com.legalcasemanagement.exception.ResourceNotFoundException;
import com.legalcasemanagement.repository.CaseRepository;
import com.legalcasemanagement.repository.DocumentRepository;
import com.legalcasemanagement.dto.DocumentDTO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;
import java.util.UUID;

@Service
@Transactional
public class DocumentService {

    @Autowired
    private DocumentRepository documentRepository;

    @Autowired
    private CaseRepository caseRepository;

    private final Path uploadDir;

    public DocumentService() {
        this.uploadDir = Paths.get("uploads").toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.uploadDir);
        } catch (IOException e) {
            throw new RuntimeException("Could not create upload directory", e);
        }
    }

    public DocumentDTO uploadDocument(MultipartFile file, Long caseId, String uploadedBy) {
        Case caseEntity = caseRepository.findById(caseId)
                .orElseThrow(() -> new ResourceNotFoundException("Case not found with id: " + caseId));

        // Validate file type
        String originalFilename = StringUtils.cleanPath(file.getOriginalFilename());
        String fileType = determineFileType(originalFilename);

        // Validate file size (max 10MB)
        long fileSize = file.getSize();
        if (fileSize > 10 * 1024 * 1024) {
            throw new RuntimeException("File size must not exceed 10MB");
        }

        // Validate file extension
        List<String> allowedTypes = Arrays.asList("pdf", "doc", "docx", "jpg", "png");
        if (!allowedTypes.contains(fileType.toLowerCase())) {
            throw new RuntimeException("File type not allowed. Allowed types: pdf, doc, docx, jpg, png");
        }

        // Generate unique filename
        String fileExtension = originalFilename.substring(originalFilename.lastIndexOf(".") + 1);
        String uniqueFilename = UUID.randomUUID() + "." + fileExtension;
        String filePath = uploadDir + File.separator + uniqueFilename;

        // Save file
        try {
            file.transferTo(new File(filePath));
        } catch (IOException e) {
            throw new RuntimeException("Failed to store file", e);
        }

        Document document = new Document();
        document.setFileName(uniqueFilename);
        document.setFileType(fileType);
        document.setOriginalFilename(originalFilename);
        document.setFilePath(filePath);
        document.setFileSize(fileSize);
        document.setLegalCase(caseEntity);
        document.setUploadedBy(uploadedBy);

        Document savedDocument = documentRepository.save(document);

        // Convert to DTO
        DocumentDTO dto = new DocumentDTO();
        dto.setId(savedDocument.getId());
        dto.setFileName(savedDocument.getFileName());
        dto.setFileType(savedDocument.getFileType());
        dto.setOriginalFilename(savedDocument.getOriginalFilename());
        dto.setFilePath(savedDocument.getFilePath());
        dto.setFileSize(savedDocument.getFileSize());
        dto.setUploadedBy(savedDocument.getUploadedBy());

        return dto;
    }

    public Resource downloadDocument(Long documentId) throws MalformedURLException {
        Document document = documentRepository.findById(documentId)
                .orElseThrow(() -> new ResourceNotFoundException("Document not found with id: " + documentId));

        Path filePath = Paths.get(document.getFilePath()).normalize();
        Resource resource = new UrlResource(filePath.toUri());

        if (!resource.exists()) {
            throw new ResourceNotFoundException("Document file not found");
        }

        return resource;
    }

    public List<DocumentDTO> getDocumentsByCase(Long caseId) {
        Case caseEntity = caseRepository.findById(caseId)
                .orElseThrow(() -> new ResourceNotFoundException("Case not found with id: " + caseId));

        List<Document> documents = documentRepository.findByLegalCase(caseEntity);

        return documents.stream().map(doc -> {
            DocumentDTO dto = new DocumentDTO();
            dto.setId(doc.getId());
            dto.setFileName(doc.getFileName());
            dto.setFileType(doc.getFileType());
            dto.setOriginalFilename(doc.getOriginalFilename());
            dto.setFilePath(doc.getFilePath());
            dto.setFileSize(doc.getFileSize());
            dto.setUploadedBy(doc.getUploadedBy());
            return dto;
        }).collect(Collectors.toList());
    }

    public List<DocumentDTO> getAllDocuments() {
        return documentRepository.findAll().stream().map(doc -> {
            DocumentDTO dto = new DocumentDTO();
            dto.setId(doc.getId());
            dto.setFileName(doc.getFileName());
            dto.setFileType(doc.getFileType());
            dto.setOriginalFilename(doc.getOriginalFilename());
            dto.setFilePath(doc.getFilePath());
            dto.setFileSize(doc.getFileSize());
            dto.setUploadedBy(doc.getUploadedBy());
            return dto;
        }).collect(Collectors.toList());
    }

    public void deleteDocument(Long id) {
        Document document = documentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Document not found with id: " + id));

        // Delete the physical file
        Path filePath = Paths.get(document.getFilePath()).normalize();
        if (Files.exists(filePath)) {
            try {
                Files.delete(filePath);
            } catch (IOException e) {
                System.err.println("Failed to delete file: " + e.getMessage());
            }
        }

        logActivity("DELETE_DOCUMENT", "Document", document.getId(), "Document deleted: " + document.getOriginalFilename());

        documentRepository.deleteById(id);
    }

    private String determineFileType(String originalFilename) {
        String fileName = originalFilename.toLowerCase();
        if (fileName.endsWith(".pdf")) return "PDF";
        if (fileName.endsWith(".doc")) return "DOC";
        if (fileName.endsWith(".docx")) return "DOCX";
        if (fileName.endsWith(".jpg")) return "JPG";
        if (fileName.endsWith(".jpeg")) return "JPEG";
        if (fileName.endsWith(".png")) return "PNG";
        return "UNKNOWN";
    }

    private void logActivity(String action, String entityType, Long entityId, String description) {
        System.out.println("Activity: " + action + " - " + entityType + " - " + entityId + " - " + description);
    }
}