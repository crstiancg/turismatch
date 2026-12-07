package pe.turismomach.compartido.response;

import org.springframework.data.domain.Page;

import java.util.List;

/** Página de resultados con forma estable para el frontend (no se expone {@code Page} de Spring). */
public record PageResponse<T>(
        List<T> content,
        int page,
        int size,
        long totalElements,
        int totalPages,
        boolean last
) {
    public static <T> PageResponse<T> of(Page<T> page) {
        return new PageResponse<>(
                page.getContent(),
                page.getNumber(),
                page.getSize(),
                page.getTotalElements(),
                page.getTotalPages(),
                page.isLast()
        );
    }
}
