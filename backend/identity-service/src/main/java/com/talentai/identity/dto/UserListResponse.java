// UserListResponse.java
package com.talentai.identity.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserListResponse {
    private List<UserDTO> users;
    private long totalElements;
    private int totalPages;
    private int currentPage;
    private int pageSize;
}