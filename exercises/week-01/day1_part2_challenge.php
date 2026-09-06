<?php

declare(strict_types=1);

/**
 * 🧪 DAY 1 (PART 2): ADVANCED TYPES & BACKED ENUMS LAB
 * 
 * Topics:
 * 1. Readonly Classes (Immutability)
 * 2. Intersection Types (TypeA & TypeB)
 * 3. DNF Types ((TypeA & TypeB) | null)
 * 4. Backed Enums with Methods & Interfaces
 */

// =========================================================================
// 1. BACKED ENUMS WITH METHODS & INTERFACES
// =========================================================================
interface HasColor {
    public function color(): string;
}

enum PaymentStatus: string implements HasColor
{
    case PENDING   = 'pending';
    case COMPLETED = 'completed';
    case FAILED    = 'failed';

    public function color(): string
    {
        return match ($this) {
            self::PENDING   => 'yellow',
            self::COMPLETED => 'green',
            self::FAILED    => 'red',
        };
    }

    public function isFinal(): bool
    {
        return match ($this) {
            self::COMPLETED, self::FAILED => true,
            self::PENDING                 => false,
        };
    }
}

// =========================================================================
// 2. READONLY CLASS (Immutable Value Object)
// =========================================================================
readonly class Money
{
    public function __construct(
        public float $amount,
        public string $currency = 'EUR'
    ) {}
}

// =========================================================================
// 3. INTERSECTION & DNF TYPES
// =========================================================================
interface Identifiable {
    public function getId(): string;
}

readonly class Invoice implements Identifiable, JsonSerializable
{
    public function __construct(
        public string $id,
        public Money $money,
        public PaymentStatus $status
    ) {}

    public function getId(): string
    {
        return $this->id;
    }

    public function jsonSerialize(): array
    {
        return [
            'id'       => $this->id,
            'amount'   => $this->money->amount,
            'currency' => $this->money->currency,
            'status'   => $this->status->value,
            'color'    => $this->status->color(),
        ];
    }
}

// DNF Type: accepts (Identifiable & JsonSerializable) OR null
function renderInvoiceJson((Identifiable & JsonSerializable) | null $item): string
{
    if ($item === null) {
        return json_encode(['error' => 'Invoice not found']);
    }

    return json_encode($item, JSON_PRETTY_PRINT);
}

// =========================================================================
// 🚀 TEST EXECUTION
// =========================================================================
$money = new Money(249.99);
$invoice = new Invoice('INV-2026-001', $money, PaymentStatus::COMPLETED);

echo "--- 1. ENUM WITH METHODS ---\n";
echo "Enum Value: " . $invoice->status->value . "\n";
echo "Badge Color: " . $invoice->status->color() . "\n";
echo "Is Final: " . ($invoice->status->isFinal() ? 'Yes' : 'No') . "\n\n";

echo "--- 2. READONLY IMMUTABILITY ---\n";
echo "Invoice Amount: " . $invoice->money->amount . " " . $invoice->money->currency . "\n\n";

echo "--- 3. DNF & INTERSECTION SERIALIZATION ---\n";
echo renderInvoiceJson($invoice) . "\n\n";

echo "--- 4. DNF WITH NULL ---\n";
echo renderInvoiceJson(null) . "\n";
