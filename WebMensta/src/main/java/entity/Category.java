package entity;

public class Category {
    private Integer id;         
    private String categoryCode;
    private String categoryName;
    private String description;

    public Category() {}
    public Category(String categoryCode) { this.categoryCode = categoryCode; }

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public String getCategoryCode() { return categoryCode; }
    public void setCategoryCode(String categoryCode) { this.categoryCode = categoryCode; }
    public String getCategoryName() { return categoryName; }
    public void setCategoryName(String categoryName) { this.categoryName = categoryName; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}
