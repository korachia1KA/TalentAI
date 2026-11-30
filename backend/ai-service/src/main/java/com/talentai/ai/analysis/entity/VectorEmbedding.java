// src/main/java/com/talentai/ai/analysis/entity/VectorEmbedding.java

package com.talentai.ai.analysis.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.ColumnTransformer;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "vector_embeddings")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VectorEmbedding {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    // ✅ Augmenter la taille à 10000 ou utiliser TEXT
    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    @Column(columnDefinition = "TEXT")
    private String metadata;

    @Column(name = "content_type")
    private String contentType;

    @Column(name = "embedding_model")
    private String embeddingModel;

    @Column(name = "embedding_vector", columnDefinition = "vector(768)")
    @ColumnTransformer(
            write = "?::vector"
    )
    private String embeddingVector;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}