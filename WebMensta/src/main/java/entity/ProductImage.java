package entity;

import java.time.LocalDateTime;

public class ProductImage {
    private Integer id;          
    private String productGroup;
    private String color;
    private String fileName;
    private Integer sortOrder;
    private LocalDateTime createdAt;

    public ProductImage() {
        this.createdAt = LocalDateTime.now();
    }

    public ProductImage(Integer id,
                        String productGroup,
                        String color,
                        String fileName,
                        Integer sortOrder,
                        LocalDateTime createdAt) {
        this.id = id;
        this.productGroup = productGroup;
        this.color = color;
        this.fileName = fileName;
        this.sortOrder = sortOrder;
        this.createdAt = createdAt;
    }

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getProductGroup() { return productGroup; }
    public void setProductGroup(String productGroup) { this.productGroup = productGroup; }

    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }

    public String getFileName() { return fileName; }
    public void setFileName(String fileName) { this.fileName = fileName; }

    public Integer getSortOrder() { return sortOrder; }
    public void setSortOrder(Integer sortOrder) { this.sortOrder = sortOrder; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    @Override
    public String toString() {
        return "ProductImage{" +
                "id=" + id +
                ", productGroup='" + productGroup + '\'' +
                ", color='" + color + '\'' +
                ", fileName='" + fileName + '\'' +
                ", sortOrder=" + sortOrder +
                ", createdAt=" + createdAt +
                '}';
    }
}
