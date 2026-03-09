package com.vyomira.tech.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class CompanyResponse {
    private UUID id;
    private String name;
    private String industry;
    private String website;
    private String companySize;
    private String headquartersLocation;
    private String description;
    private String logoUrl;
    private Boolean isActive;
    private UUID assignedSalesId;
    private String assignedSalesName;
    private List<ContactResponse> contacts;
    private int mandatesCount;
    private Instant createdAt;
    private Instant updatedAt;

    @Data
    @Builder
    @AllArgsConstructor
    @NoArgsConstructor
    public static class ContactResponse {
        private UUID id;
        private String firstName;
        private String lastName;
        private String email;
        private String phone;
        private String designation;
        private String department;
        private Boolean isPrimary;
        private String linkedinUrl;
    }
}
