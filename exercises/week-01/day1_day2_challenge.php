<?php

declare(strict_types=1);

/**
 * 🎯 DAY 1 & DAY 2 HANDS-ON REFACTORING CHALLENGE
 * 
 * Instructions:
 * Refactor this legacy PHP 7.4 code into clean, modern PHP 8.3+ code using:
 * 1. Constructor Property Promotion (and readonly)
 * 2. Match Expression
 * 3. Nullsafe Operator (?->)
 */

// =========================================================================
// Supporting Models (For context)
// =========================================================================
class Country {
    public function __construct(public string $name) {}
}

class Address {
    public function __construct(public ?Country $country = null) {}
}

class Customer {
    public function __construct(public ?Address $address = null) {}
}

// =========================================================================
// 🔴 TASK 1: Refactor this boilerplate DTO using Constructor Property Promotion
// =========================================================================
class OrderNotificationDto
{
    //old version
    // private string $orderId;
    // private float $amount;
    // private ?Customer $customer;
    // private string $status;

    // public function __construct(
    //     string $orderId,
    //     float $amount,
    //     ?Customer $customer,
    //     string $status
    // ) {
    //     $this->orderId = $orderId;
    //     $this->amount = $amount;
    //     $this->customer = $customer;
    //     $this->status = $status;
    // }
    

    public function __construct(
        private string $orderId,
        private float $amount,
        private ?Customer $customer,
        private string $status,
    ) {}

    public function getOrderId(): string
    {
        return $this->orderId;
    }

    public function getAmount(): float
    {
        return $this->amount;
    }

    public function getCustomer(): ?Customer
    {
        return $this->customer;
    }

    public function getStatus(): string
    {
        return $this->status;
    }
}

// =========================================================================
// 🔴 TASK 2: Refactor this clunky switch statement using a match expression
// =========================================================================
function getStatusBadgeClass(string $status): string
{
    $badgeClass = '';

    //old version
    // switch ($status) {
    //     case 'pending':
    //         $badgeClass = 'badge-warning';
    //         break;
    //     case 'paid':
    //     case 'processing':
    //         $badgeClass = 'badge-info';
    //         break;
    //     case 'shipped':
    //     case 'delivered':
    //         $badgeClass = 'badge-success';
    //         break;
    //     case 'cancelled':
    //     case 'refunded':
    //         $badgeClass = 'badge-danger';
    //         break;
    //     default:
    //         $badgeClass = 'badge-secondary';
    //         break;
    // }
    $badgeClass = match($status) {
        "pending" => "badge-warning",
        "paid" => "badge-info",
        "processing" => "badge-info",
        "shipped" => "badge-success",
        "delivered" => "badge-success",
        "cancelled" => "badge-danger",
        "refunded" => "badge-danger",
        default => "badge-secondary",
    };

    return $badgeClass;
}

// =========================================================================
// 🔴 TASK 3: Eliminate the nested if-null pyramid using the Nullsafe Operator (?->)
// =========================================================================
function getCustomerCountryName(?OrderNotificationDto $order): string
{
    //old version
    //  if ($order !== null) {
    //     $customer = $order->getCustomer();
    //     if ($customer !== null) {
    //         $address = $customer->address;
    //         if ($address !== null) {
    //             $country = $address->country;
    //             if ($country !== null) {
    //                 return $country->name;
    //             }
    //         }
    //     }
    // }
    

    return $order?->getCustomer()?->address?->country?->name ?? 'Unknown Country';
}
