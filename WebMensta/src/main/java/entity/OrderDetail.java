package entity;

import java.math.BigDecimal;

public class OrderDetail {
    private Integer id;          
    private Order order;        
    private Product product;     
    private String size;
    private Integer quantity;
    private BigDecimal price;        
    private BigDecimal totalPrice;   

    public OrderDetail() {}
    public OrderDetail(Integer id, Order order, Product product, String size,
                       Integer quantity, BigDecimal price, BigDecimal totalPrice) {
        this.id = id; this.order = order; this.product = product; this.size = size;
        this.quantity = quantity; this.price = price; this.totalPrice = totalPrice;
    }

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public Order getOrder() { return order; }
    public void setOrder(Order order) { this.order = order; }
    public Product getProduct() { return product; }
    public void setProduct(Product product) { this.product = product; }
    public String getSize() { return size; }
    public void setSize(String size) { this.size = size; }
    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }
    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }
    public BigDecimal getTotalPrice() { return totalPrice; }
    public void setTotalPrice(BigDecimal totalPrice) { this.totalPrice = totalPrice; }
}
