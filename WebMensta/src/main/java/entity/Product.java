package entity;

public class Product {
    private Integer id;        
    private String productId;    
    private String productName;
    private String color;
    private String size;
    private Integer price;      
    private String description;
    private String image;
    private String categoryCode;
    private boolean isHot;
    private boolean isNew;
    private boolean isOutsale;
    private Integer stockQuantity;
    private String productGroup; 
    private boolean isMain;
    private String typeId;
    private boolean isDeleted;

    public Product() {}
    public Product(String productId) { this.productId = productId; }

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public String getProductId() { return productId; }
    public void setProductId(String productId) { this.productId = productId; }
    public String getProductName() { return productName; }
    public void setProductName(String productName) { this.productName = productName; }
    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }
    public String getSize() { return size; }
    public void setSize(String size) { this.size = size; }
    public Integer getPrice() { return price; }
    public void setPrice(Integer price) { this.price = price; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getImage() { return image; }
    public void setImage(String image) { this.image = image; }
    public String getCategoryCode() { return categoryCode; }
    public void setCategoryCode(String categoryCode) { this.categoryCode = categoryCode; }
    public boolean isHot() { return isHot; }
    public void setHot(boolean hot) { isHot = hot; }
    public boolean isNew() { return isNew; }
    public void setNew(boolean aNew) { isNew = aNew; }
    public boolean isOutsale() { return isOutsale; }
    public void setOutsale(boolean outsale) { isOutsale = outsale; }
    public Integer getStockQuantity() { return stockQuantity; }
    public void setStockQuantity(Integer stockQuantity) { this.stockQuantity = stockQuantity; }
    public String getProductGroup() { return productGroup; }
    public void setProductGroup(String productGroup) { this.productGroup = productGroup; }
    public boolean isMain() { return isMain; }
    public void setMain(boolean main) { isMain = main; }
    public String getTypeId() { return typeId; }
    public void setTypeId(String typeId) { this.typeId = typeId; }
    public boolean isDeleted() { return isDeleted; }
    public void setDeleted(boolean deleted) { isDeleted = deleted; }
	public Object getName() {
		// TODO Auto-generated method stub
		return null;
	}
	public void setName(String string) {
		// TODO Auto-generated method stub
		
	}
}
