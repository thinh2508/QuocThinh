package entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class Invoice {
    private Integer id;          
    private String invoiceId;    
    private BigDecimal totalAmount;
    private LocalDateTime createdAt;
    private String status;
    private Customer customer;  

    public Invoice() {
        this.createdAt = LocalDateTime.now();
    }

    public Invoice(String invoiceId) {
        this.invoiceId = invoiceId;
        this.createdAt = LocalDateTime.now();
    }

    public Invoice(Integer id, String invoiceId, BigDecimal totalAmount,
                   LocalDateTime createdAt, String status, Customer customer) {
        this.id = id;
        this.invoiceId = invoiceId;
        this.totalAmount = totalAmount;
        this.createdAt = createdAt;
        this.status = status;
        this.customer = customer;
    }

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getInvoiceId() { return invoiceId; }
    public void setInvoiceId(String invoiceId) { this.invoiceId = invoiceId; }

    public BigDecimal getTotalAmount() { return totalAmount; }
    public void setTotalAmount(BigDecimal totalAmount) { this.totalAmount = totalAmount; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Customer getCustomer() { return customer; }
    public void setCustomer(Customer customer) { this.customer = customer; }

    @Override
    public String toString() {
        return "Invoice{" +
                "id=" + id +
                ", invoiceId='" + invoiceId + '\'' +
                ", totalAmount=" + totalAmount +
                ", createdAt=" + createdAt +
                ", status='" + status + '\'' +
                ", customer=" + customer +
                '}';
    }
}
