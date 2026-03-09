package com.vyomira.tech.service;

import com.vyomira.tech.dto.request.CompanyContactRequest;
import com.vyomira.tech.dto.request.CompanyRequest;
import com.vyomira.tech.dto.response.CompanyResponse;
import com.vyomira.tech.dto.response.PageResponse;
import com.vyomira.tech.entity.Company;
import com.vyomira.tech.entity.CompanyContact;
import com.vyomira.tech.entity.User;
import com.vyomira.tech.exception.ResourceNotFoundException;
import com.vyomira.tech.repository.CompanyContactRepository;
import com.vyomira.tech.repository.CompanyRepository;
import com.vyomira.tech.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CompanyService {

    private final CompanyRepository companyRepository;
    private final CompanyContactRepository companyContactRepository;
    private final UserRepository userRepository;

    @Transactional
    public CompanyResponse createCompany(CompanyRequest request) {
        Company company = Company.builder()
                .name(request.getName())
                .industry(request.getIndustry())
                .website(request.getWebsite())
                .companySize(request.getCompanySize())
                .headquartersLocation(request.getHeadquartersLocation())
                .description(request.getDescription())
                .logoUrl(request.getLogoUrl())
                .isActive(true)
                .build();

        if (request.getAssignedSalesId() != null) {
            User sales = userRepository.findById(request.getAssignedSalesId())
                    .orElseThrow(() -> new ResourceNotFoundException("User", "id", request.getAssignedSalesId()));
            company.setAssignedSales(sales);
        }

        company = companyRepository.save(company);
        return mapToResponse(company);
    }

    @Transactional(readOnly = true)
    public CompanyResponse getCompany(UUID id) {
        Company company = companyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Company", "id", id));
        return mapToResponse(company);
    }

    @Transactional(readOnly = true)
    public PageResponse<CompanyResponse> getCompanies(Boolean isActive, String industry, UUID salesId,
                                                       String search, Pageable pageable) {
        Page<Company> page = companyRepository.findByFilters(isActive, industry, salesId, search, pageable);
        Page<CompanyResponse> responsePage = page.map(this::mapToResponse);
        return PageResponse.from(responsePage);
    }

    @Transactional
    public CompanyResponse updateCompany(UUID id, CompanyRequest request) {
        Company company = companyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Company", "id", id));

        company.setName(request.getName());
        company.setIndustry(request.getIndustry());
        company.setWebsite(request.getWebsite());
        company.setCompanySize(request.getCompanySize());
        company.setHeadquartersLocation(request.getHeadquartersLocation());
        company.setDescription(request.getDescription());
        company.setLogoUrl(request.getLogoUrl());

        if (request.getAssignedSalesId() != null) {
            User sales = userRepository.findById(request.getAssignedSalesId())
                    .orElseThrow(() -> new ResourceNotFoundException("User", "id", request.getAssignedSalesId()));
            company.setAssignedSales(sales);
        }

        company = companyRepository.save(company);
        return mapToResponse(company);
    }

    @Transactional
    public CompanyResponse.ContactResponse addContact(UUID companyId, CompanyContactRequest request) {
        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new ResourceNotFoundException("Company", "id", companyId));

        CompanyContact contact = CompanyContact.builder()
                .company(company)
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .designation(request.getDesignation())
                .department(request.getDepartment())
                .isPrimary(request.getIsPrimary() != null ? request.getIsPrimary() : false)
                .linkedinUrl(request.getLinkedinUrl())
                .notes(request.getNotes())
                .build();

        contact = companyContactRepository.save(contact);
        return mapToContactResponse(contact);
    }

    @Transactional(readOnly = true)
    public List<CompanyResponse.ContactResponse> getContacts(UUID companyId) {
        List<CompanyContact> contacts = companyContactRepository.findByCompanyId(companyId);
        return contacts.stream().map(this::mapToContactResponse).toList();
    }

    private CompanyResponse mapToResponse(Company company) {
        List<CompanyResponse.ContactResponse> contacts = company.getContacts().stream()
                .map(this::mapToContactResponse)
                .toList();

        return CompanyResponse.builder()
                .id(company.getId())
                .name(company.getName())
                .industry(company.getIndustry())
                .website(company.getWebsite())
                .companySize(company.getCompanySize())
                .headquartersLocation(company.getHeadquartersLocation())
                .description(company.getDescription())
                .logoUrl(company.getLogoUrl())
                .isActive(company.getIsActive())
                .assignedSalesId(company.getAssignedSales() != null ? company.getAssignedSales().getId() : null)
                .assignedSalesName(company.getAssignedSales() != null ? company.getAssignedSales().getFullName() : null)
                .contacts(contacts)
                .mandatesCount(company.getMandates().size())
                .createdAt(company.getCreatedAt())
                .updatedAt(company.getUpdatedAt())
                .build();
    }

    private CompanyResponse.ContactResponse mapToContactResponse(CompanyContact contact) {
        return CompanyResponse.ContactResponse.builder()
                .id(contact.getId())
                .firstName(contact.getFirstName())
                .lastName(contact.getLastName())
                .email(contact.getEmail())
                .phone(contact.getPhone())
                .designation(contact.getDesignation())
                .department(contact.getDepartment())
                .isPrimary(contact.getIsPrimary())
                .linkedinUrl(contact.getLinkedinUrl())
                .build();
    }
}
