package com.vyomira.tech.entity;

import com.vyomira.tech.enums.ResumeFormat;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;
import java.util.Map;

@Entity
@Table(name = "resumes")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Resume extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "candidate_id", nullable = false)
    private Candidate candidate;

    @Column(name = "original_filename", nullable = false)
    private String originalFilename;

    @Enumerated(EnumType.STRING)
    @Column(name = "file_format", nullable = false)
    private ResumeFormat fileFormat;

    @Column(name = "s3_raw_key", nullable = false)
    private String s3RawKey;

    @Column(name = "s3_parsed_key")
    private String s3ParsedKey;

    @Column(name = "s3_masked_key")
    private String s3MaskedKey;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "parsed_data", columnDefinition = "jsonb")
    private Map<String, Object> parsedData;

    @Column(name = "is_primary", nullable = false)
    @Builder.Default
    private Boolean isPrimary = false;

    @Column(name = "parsed_at")
    private Instant parsedAt;
}
