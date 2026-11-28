package com.legalcasemanagement.controller;

import com.legalcasemanagement.dto.DocumentDTO;
import com.legalcasemanagement.service.DocumentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;

@RestController
@RequestMapping("/api/documents")
public class DocumentController {

    @Autowired
    private DocumentService documentService;

    @PostMapping("/upload")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ADVOCATE') or hasRole('STAFF')")
    public ResponseEntity<DocumentDTO> uploadDocument(
            @RequestParam("file") MultipartFile file,
            @RequestParam("caseId") Long caseId,
            @RequestParam("uploadedBy") String uploadedBy) {

        DocumentDTO uploadedDoc = documentService.uploadDocument(file, caseId, uploadedBy);
        return new ResponseEntity<>(uploadedDoc, HttpStatus.CREATED);
    }

    @GetMapping("/case/{caseId}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ADVOCATE') or hasRole('STAFF')")
    public ResponseEntity<List<DocumentDTO>> getDocumentsByCase(@PathVariable Long caseId) {
        List<DocumentDTO> documents = documentService.getDocumentsByCase(caseId);
        return ResponseEntity.ok(documents);
    }

    @GetMapping("/download/{documentId}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ADVOCATE') or hasRole('STAFF')")
    public ResponseEntity<Resource> downloadDocument(@PathVariable Long documentId) throws MalformedURLException, IOException {
        Resource resource = documentService.downloadDocument(documentId);

        try {
            Path filePath = resource.getFile().toPath();
            String contentType = Files.probeContentType(filePath);
            if (contentType == null) {
                contentType = MediaType.APPLICATION_OCTET_STREAM_VALUE;
            }
            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(contentType))
                    .header(HttpHeaders.CONTENT_DISPOSITION,
                            "attachment; filename=\"" + resource.getFilename() + "\"")
                    .body(resource);
        } catch (MalformedURLException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('ADVOCATE') or hasRole('STAFF')")
    public ResponseEntity<List<DocumentDTO>> getAllDocuments() {
        return ResponseEntity.ok(documentService.getAllDocuments());
    }
}