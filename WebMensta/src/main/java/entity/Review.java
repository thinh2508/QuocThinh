package entity;

import java.time.LocalDateTime;

public class Review {
    private Integer id;          
    private String reviewCode;   
    private Product product;    
    private Customer customer;  
    private Invoice invoice;     
    private Integer rating;      
    private String content;
    private LocalDateTime createdAt;

    public Review() {
        this.createdAt = LocalDateTime.now();
    }

    public Review(Integer id, String reviewCode, Product product, Customer customer,
                  Invoice invoice, Integer rating, String content, LocalDateTime createdAt) {
        this.id = id;
        this.reviewCode = reviewCode;
        this.product = product;
        this.customer = customer;
        this.invoice = invoice;
        this.rating = rating;
        this.content = content;
        this.createdAt = createdAt != null ? createdAt : LocalDateTime.now();
    }

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getReviewCode() { return reviewCode; }
    public void setReviewCode(String reviewCode) { this.reviewCode = reviewCode; }

    public Product getProduct() { return product; }
    public void setProduct(Product product) { this.product = product; }

    public Customer getCustomer() { return customer; }
    public void setCustomer(Customer customer) { this.customer = customer; }

    public Invoice getInvoice() { return invoice; }
    public void setInvoice(Invoice invoice) { this.invoice = invoice; }

    public Integer getRating() { return rating; }
    public void setRating(Integer rating) { this.rating = rating; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    @Override
    public String toString() {
        return "Review{" +
                "id=" + id +
                ", reviewCode='" + reviewCode + '\'' +
                ", product=" + product +
                ", customer=" + customer +
                ", invoice=" + invoice +
                ", rating=" + rating +
                ", content='" + content + '\'' +
                ", createdAt=" + createdAt +
                '}';
    }
}
