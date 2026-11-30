// src/main/java/com/talentai/ai/analysis/repository/VectorRepository.java

package com.talentai.ai.analysis.repository;

import com.talentai.ai.analysis.entity.VectorEmbedding;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface VectorRepository extends JpaRepository<VectorEmbedding, UUID> {

    // ✅ Distance cosinus (<=>) au lieu de euclidienne (<->)
    @Query(value = """
        SELECT * FROM vector_embeddings 
        WHERE embedding_vector <=> cast(:embedding as vector) < :threshold
        ORDER BY embedding_vector <=> cast(:embedding as vector)
        LIMIT :limit
        """, nativeQuery = true)
    List<VectorEmbedding> findSimilarVectors(
            @Param("embedding") String embedding,
            @Param("threshold") double threshold,
            @Param("limit") int limit
    );

    // ✅ Distance cosinus également pour la recherche par type
    @Query(value = """
        SELECT * FROM vector_embeddings 
        WHERE content_type = :contentType
        AND embedding_vector <=> cast(:embedding as vector) < :threshold
        ORDER BY embedding_vector <=> cast(:embedding as vector)
        LIMIT :limit
        """, nativeQuery = true)
    List<VectorEmbedding> findSimilarVectorsByType(
            @Param("embedding") String embedding,
            @Param("contentType") String contentType,
            @Param("threshold") double threshold,
            @Param("limit") int limit
    );
}