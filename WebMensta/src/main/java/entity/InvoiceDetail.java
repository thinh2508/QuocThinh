package entity;

import java.math.BigDecimal;

import entity.Invoice;
import entity.Product;

public class InvoiceDetail {
    private Product product;
    private Invoice invoice;
    private Integer quantity;
    private BigDecimal unitPrice;

    public Product getProduct() { return product; }
    public void setProduct(Product product) { this.product = product; }

    public Invoice getInvoice() { return invoice; }
    public void setInvoice(Invoice invoice) { this.invoice = invoice; }

    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }

    public BigDecimal getUnitPrice() { return unitPrice; }
    public void setUnitPrice(BigDecimal unitPrice) { this.unitPrice = unitPrice; }
}
