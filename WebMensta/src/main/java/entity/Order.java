package entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class Order {
	private String orderId;
	private Customer customer;
	private LocalDateTime orderDate;
	private BigDecimal totalAmount;
	private BigDecimal shippingFee;
	private String status;
	private String fullName;
	private String phoneNumber;
	private String address;
	private String paymentMethod;
	private String note;
	private boolean isConfirmed;
	private String voucherCode;
	private BigDecimal discountAmount;

	public Order() {

		this.orderDate = LocalDateTime.now();
	}

	public Order(String orderId) {
		this.orderId = orderId;
		this.orderDate = LocalDateTime.now();
	}

	public Order(String orderId, Customer customer, LocalDateTime orderDate, BigDecimal totalAmount,
			BigDecimal shippingFee, String status, String fullName, String phoneNumber, String address,
			String paymentMethod, String note, boolean isConfirmed, String voucherCode, BigDecimal discountAmount) {
		this.orderId = orderId;
		this.customer = customer;
		this.orderDate = orderDate;
		this.totalAmount = totalAmount;
		this.shippingFee = shippingFee;
		this.status = status;
		this.fullName = fullName;
		this.phoneNumber = phoneNumber;
		this.address = address;
		this.paymentMethod = paymentMethod;
		this.note = note;
		this.isConfirmed = isConfirmed;
		this.voucherCode = voucherCode;
		this.discountAmount = discountAmount;
	}

	// Getters & Setters

	public String getOrderId() {
		return orderId;
	}

	public void setOrderId(String orderId) {
		this.orderId = orderId;
	}

	public Customer getCustomer() {
		return customer;
	}

	public void setCustomer(Customer customer) {
		this.customer = customer;
	}

	public LocalDateTime getOrderDate() {
		return orderDate;
	}

	public void setOrderDate(LocalDateTime orderDate) {
		this.orderDate = orderDate;
	}

	public BigDecimal getTotalAmount() {
		return totalAmount;
	}

	public void setTotalAmount(BigDecimal totalAmount) {
		this.totalAmount = totalAmount;
	}

	public BigDecimal getShippingFee() {
		return shippingFee;
	}

	public void setShippingFee(BigDecimal shippingFee) {
		this.shippingFee = shippingFee;
	}

	public String getStatus() {
		return status;
	}

	public void setStatus(String status) {
		this.status = status;
	}

	public String getFullName() {
		return fullName;
	}

	public void setFullName(String fullName) {
		this.fullName = fullName;
	}

	public String getPhoneNumber() {
		return phoneNumber;
	}

	public void setPhoneNumber(String phoneNumber) {
		this.phoneNumber = phoneNumber;
	}

	public String getAddress() {
		return address;
	}

	public void setAddress(String address) {
		this.address = address;
	}

	public String getPaymentMethod() {
		return paymentMethod;
	}

	public void setPaymentMethod(String paymentMethod) {
		this.paymentMethod = paymentMethod;
	}

	public String getNote() {
		return note;
	}

	public void setNote(String note) {
		this.note = note;
	}

	public boolean isConfirmed() {
		return isConfirmed;
	}

	public void setConfirmed(boolean confirmed) {
		isConfirmed = confirmed;
	}

	public String getVoucherCode() {
		return voucherCode;
	}

	public void setVoucherCode(String voucherCode) {
		this.voucherCode = voucherCode;
	}

	public BigDecimal getDiscountAmount() {
		return discountAmount;
	}

	public void setDiscountAmount(BigDecimal discountAmount) {
		this.discountAmount = discountAmount;
	}

	@Override
	public String toString() {
		return "Order{" + "orderId='" + orderId + '\'' + ", customer=" + customer + ", orderDate=" + orderDate
				+ ", totalAmount=" + totalAmount + ", shippingFee=" + shippingFee + ", status='" + status + '\''
				+ ", fullName='" + fullName + '\'' + ", phoneNumber='" + phoneNumber + '\'' + ", address='" + address
				+ '\'' + ", paymentMethod='" + paymentMethod + '\'' + ", note='" + note + '\'' + ", isConfirmed="
				+ isConfirmed + ", voucherCode='" + voucherCode + '\'' + ", discountAmount=" + discountAmount + '}';
	}
}
