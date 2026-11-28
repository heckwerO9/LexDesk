package com.legalcasemanagement.service;

import com.legalcasemanagement.entity.Case;
import com.legalcasemanagement.entity.Client;
import com.legalcasemanagement.exception.ResourceNotFoundException;
import com.legalcasemanagement.repository.ClientRepository;
import com.legalcasemanagement.dto.ClientDTO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@Transactional
public class ClientService {

    @Autowired
    private ClientRepository clientRepository;

    public ClientDTO createClient(ClientDTO clientDTO) {
        // Check if email already exists
        if (clientRepository.findByEmail(clientDTO.getEmail()).isPresent()) {
            throw new RuntimeException("Email already exists: " + clientDTO.getEmail());
        }

        Client client = new Client();
        client.setFullName(clientDTO.getFullName());
        client.setEmail(clientDTO.getEmail());
        client.setPhone(clientDTO.getPhone());
        client.setAddress(clientDTO.getAddress());
        client.setClientType(clientDTO.getClientType());

        Client savedClient = clientRepository.save(client);

        // Convert to DTO
        ClientDTO result = new ClientDTO();
        result.setId(savedClient.getId());
        result.setFullName(savedClient.getFullName());
        result.setEmail(savedClient.getEmail());
        result.setPhone(savedClient.getPhone());
        result.setAddress(savedClient.getAddress());
        result.setClientType(savedClient.getClientType());

        return result;
    }

    public ClientDTO getClientById(Long id) {
        Client client = clientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Client not found with id: " + id));

        ClientDTO dto = new ClientDTO();
        dto.setId(client.getId());
        dto.setFullName(client.getFullName());
        dto.setEmail(client.getEmail());
        dto.setPhone(client.getPhone());
        dto.setAddress(client.getAddress());
        dto.setClientType(client.getClientType());

        return dto;
    }

    public Page<ClientDTO> getAllClients(int page, int size, String sortBy) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortBy));
        Page<Client> clientPage = clientRepository.findAll(pageable);

        return clientPage.map(client -> {
            ClientDTO dto = new ClientDTO();
            dto.setId(client.getId());
            dto.setFullName(client.getFullName());
            dto.setEmail(client.getEmail());
            dto.setPhone(client.getPhone());
            dto.setAddress(client.getAddress());
            dto.setClientType(client.getClientType());
            return dto;
        });
    }

    public List<ClientDTO> searchClients(String name) {
        List<Client> clients = clientRepository.findByFullNameContaining(name);

        return clients.stream().map(client -> {
            ClientDTO dto = new ClientDTO();
            dto.setId(client.getId());
            dto.setFullName(client.getFullName());
            dto.setEmail(client.getEmail());
            dto.setPhone(client.getPhone());
            dto.setAddress(client.getAddress());
            dto.setClientType(client.getClientType());
            return dto;
        }).collect(Collectors.toList());
    }

    public ClientDTO updateClient(Long id, ClientDTO clientDTO) {
        Client existingClient = clientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Client not found with id: " + id));

        // Check if new email already exists (excluding current client)
        if (!clientDTO.getEmail().equals(existingClient.getEmail())
                && clientRepository.findByEmail(clientDTO.getEmail()).isPresent()) {
            throw new RuntimeException("Email already exists: " + clientDTO.getEmail());
        }

        existingClient.setFullName(clientDTO.getFullName());
        existingClient.setEmail(clientDTO.getEmail());
        existingClient.setPhone(clientDTO.getPhone());
        existingClient.setAddress(clientDTO.getAddress());
        existingClient.setClientType(clientDTO.getClientType());

        Client updatedClient = clientRepository.save(existingClient);

        ClientDTO result = new ClientDTO();
        result.setId(updatedClient.getId());
        result.setFullName(updatedClient.getFullName());
        result.setEmail(updatedClient.getEmail());
        result.setPhone(updatedClient.getPhone());
        result.setAddress(updatedClient.getAddress());
        result.setClientType(updatedClient.getClientType());

        return result;
    }

    public void deleteClient(Long id) {
        Client existingClient = clientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Client not found with id: " + id));

        // Check for associated cases
        Set<Case> casesSet = existingClient.getCases();
        List<Case> cases = new java.util.ArrayList<>(casesSet);
        if (cases != null && !cases.isEmpty()) {
            throw new RuntimeException("Cannot delete client with " + cases.size() + " associated cases");
        }

        logActivity("DELETE_CLIENT", "Client", existingClient.getId(), "Client deleted: " + existingClient.getFullName());

        clientRepository.deleteById(id);
    }

    private void logActivity(String action, String entityType, Long entityId, String description) {
        System.out.println("Activity: " + action + " - " + entityType + " - " + entityId + " - " + description);
    }
}