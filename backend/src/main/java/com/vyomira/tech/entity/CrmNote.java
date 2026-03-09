package com.vyomira.tech.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "crm_notes")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CrmNote extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id", nullable = false)
    private Company company;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "contact_id")
    private CompanyContact contact;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "mandate_id")
    private JobMandate mandate;

    @Column(name = "note_type", nullable = false)
    @Builder.Default
    private String noteType = "GENERAL";

    @Column(name = "content", nullable = false, columnDefinition = "TEXT")
    private String content;
}
