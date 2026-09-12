<?php

declare(strict_types=1);

namespace App\Exercises\Week01;

use Attribute;
use ReflectionClass;
use ReflectionProperty;

/**
 * =========================================================================
 * 🎯 WEEK 1 - DAY 3 HANDS-ON CHALLENGE: CUSTOM ATTRIBUTES & REFLECTION
 * =========================================================================
 * 
 * Capstone Context: "AI Application Assistant"
 * In modern Symfony and API Platform applications, custom attributes and Reflection
 * allow you to write zero-boilerplate declarative code.
 * 
 * -------------------------------------------------------------------------
 * 📋 YOUR 4 TASKS TO SOLVE:
 * -------------------------------------------------------------------------
 * 🔴 TASK 1: Define 3 custom attributes with `#[Attribute]` flags:
 *            - `FormField`: label, type, required, description
 *            - `MinLength`: min, message, and a validate() helper method
 *            - `AiAssisted`: promptInstruction, temperature
 * 
 * 🔴 TASK 2: Annotate the `JobApplicationDto` class properties with your attributes.
 * 
 * 🔴 TASK 3: Complete `FormSchemaExtractor::extractSchema(string $className)`
 *            using `ReflectionClass` and `getAttributes()`.
 * 
 * 🔴 TASK 4: Complete `AttributeValidator::validate(object $dto)`
 *            to inspect property values and return validation violations.
 * 
 * -------------------------------------------------------------------------
 * ▶️ TEST YOUR PROGRESS:
 * Run this file in your terminal:
 *   php exercises/week-01/day3_attributes_reflection.php
 * =========================================================================
 */

// =========================================================================
// 🔴 TASK 1: DEFINE CUSTOM ATTRIBUTES
// =========================================================================

/**
 * Declare this class as a PHP Attribute targeted at PROPERTIES only.
 */
#[Attribute(Attribute::TARGET_PROPERTY)]
final readonly class FormField
{
    public function __construct(
        public string $label,
        public string $type = 'text',
        public bool $required = true,
        public ?string $description = null,
    ) {}
}

/**
 * Declare this class as a repeatable Attribute targeted at PROPERTIES.
 */
#[Attribute(Attribute::TARGET_PROPERTY | Attribute::IS_REPEATABLE)]
final readonly class MinLength
{
    public function __construct(
        public int $min,
        public string $message = 'Value does not meet minimum length requirement',
    ) {}

    /**
     * Helper to validate a value against $this->min.
     * Returns error message string if invalid, or null if valid.
     */
    public function validate(mixed $value): ?string
    {
        if ($value === null || $value === '') {
            return null; // Ignore null/empty (handled by required check)
        }

        if (is_string($value) && mb_strlen($value) < $this->min) {
            return sprintf('%s (Minimum required: %d characters, got: %d)', $this->message, $this->min, mb_strlen($value));
        }

        return null;
    }
}

/**
 * Declare this class as a property attribute.
 */
#[Attribute(Attribute::TARGET_PROPERTY)]
final readonly class AiAssisted
{
    public function __construct(
        public string $promptInstruction,
        public float $temperature = 0.3,
    ) {}
}

// =========================================================================
// 🔴 TASK 2: ANNOTATE THE DOMAIN DTO
// =========================================================================

final readonly class JobApplicationDto
{
    public function __construct(
        #[FormField(label: 'Full Name', type: 'text', required: true, description: 'Applicant legal full name')]
        #[MinLength(min: 3, message: 'Full name must be at least 3 characters')]
        public string $fullName,

        #[FormField(label: 'Email Address', type: 'email', required: true)]
        public string $email,

        #[FormField(label: 'Cover Letter', type: 'textarea', required: true, description: 'Tell us why you are a great fit')]
        #[MinLength(min: 20, message: 'Cover letter is too brief')]
        #[AiAssisted(promptInstruction: 'Review tone and suggest professional improvements', temperature: 0.4)]
        public string $coverLetter,

        #[FormField(label: 'Expected Annual Salary (€)', type: 'number', required: false)]
        public ?int $expectedSalary = null,
    ) {}
}

// =========================================================================
// 🔴 TASK 3: IMPLEMENT SCHEMA EXTRACTOR WITH REFLECTION API
// =========================================================================

final class FormSchemaExtractor
{
    /**
     * Inspects a DTO class using Reflection and returns a structured schema array
     * formatted for frontend dynamic form renderers (Nuxt 3 / React Native).
     *
     * @param class-string $className
     * @return array<string, array<string, mixed>>
     */
    public function extractSchema(string $className): array
    {
        // Step 1: Create a ReflectionClass instance for $className
        $reflection = new ReflectionClass($className);
        $schema = [];

        // Step 2: Loop over each property via $reflection->getProperties()
        foreach ($reflection->getProperties() as $property) {
            $propertyName = $property->getName();

            // Step 3: Check for FormField attribute
            $formFieldAttributes = $property->getAttributes(FormField::class);
            if (empty($formFieldAttributes)) {
                continue;
            }

            /** @var FormField $fieldConfig */
            $fieldConfig = $formFieldAttributes[0]->newInstance();

            // Step 4: Check for optional AiAssisted attribute
            $aiAttributes = $property->getAttributes(AiAssisted::class);
            $aiConfig = !empty($aiAttributes) ? $aiAttributes[0]->newInstance() : null;

            // Step 5: Check for optional MinLength attribute
            $minLengthAttributes = $property->getAttributes(MinLength::class);
            $minLength = !empty($minLengthAttributes) ? $minLengthAttributes[0]->newInstance()->min : null;

            // Step 6: Build the property schema map
            $schema[$propertyName] = [
                'name' => $propertyName,
                'label' => $fieldConfig->label,
                'type' => $fieldConfig->type,
                'required' => $fieldConfig->required,
                'description' => $fieldConfig->description,
                'min_length' => $minLength,
                'ai_assisted' => $aiConfig !== null,
                'ai_instruction' => $aiConfig?->promptInstruction,
            ];
        }

        return $schema;
    }
}

// =========================================================================
// 🔴 TASK 4: IMPLEMENT ATTRIBUTE-BASED VALIDATOR
// =========================================================================

final class AttributeValidator
{
    /**
     * Validates a given DTO object using its property attributes.
     * Returns an array of error messages keyed by property name: ['fieldName' => ['Error 1', ...]]
     *
     * @return array<string, list<string>>
     */
    public function validate(object $dto): array
    {
        $reflection = new ReflectionClass($dto);
        $violations = [];

        foreach ($reflection->getProperties() as $property) {
            $propertyName = $property->getName();
            $value = $property->getValue($dto);

            // 1. Validate FormField 'required' constraint
            $formFieldAttrs = $property->getAttributes(FormField::class);
            if (!empty($formFieldAttrs)) {
                /** @var FormField $formField */
                $formField = $formFieldAttrs[0]->newInstance();
                if ($formField->required && ($value === null || (is_string($value) && trim($value) === ''))) {
                    $violations[$propertyName][] = sprintf('%s is required.', $formField->label);
                }
            }

            // 2. Validate MinLength constraints
            $minLengthAttrs = $property->getAttributes(MinLength::class);
            foreach ($minLengthAttrs as $attr) {
                /** @var MinLength $constraint */
                $constraint = $attr->newInstance();
                $error = $constraint->validate($value);
                if ($error !== null) {
                    $violations[$propertyName][] = $error;
                }
            }
        }

        return $violations;
    }
}

// =========================================================================
// 🧪 SECTION 5: AUTOMATED VERIFICATION TEST RUNNER
// =========================================================================

function runTests(): void
{
    echo "\n\033[1;36m========================================================\033[0m\n";
    echo "\033[1;36m🧪 WEEK 1 DAY 3: ATTRIBUTES & REFLECTION TEST SUITE\033[0m\n";
    echo "\033[1;36m========================================================\033[0m\n\n";

    $passed = 0;
    $total = 4;

    $extractor = new FormSchemaExtractor();
    $validator = new AttributeValidator();

    // ---------------------------------------------------------------------
    // Test 1: Extract Schema Metadata via Reflection
    // ---------------------------------------------------------------------
    $schema = $extractor->extractSchema(JobApplicationDto::class);

    if (
        isset($schema['fullName'], $schema['coverLetter'], $schema['expectedSalary']) &&
        $schema['coverLetter']['ai_assisted'] === true &&
        $schema['coverLetter']['min_length'] === 20 &&
        $schema['fullName']['required'] === true &&
        $schema['expectedSalary']['required'] === false
    ) {
        echo "✅ \033[32mTest 1 Passed:\033[0m FormSchemaExtractor correctly reflects class attributes & metadata.\n";
        $passed++;
    } else {
        echo "❌ \033[31mTest 1 Failed:\033[0m Schema extraction output does not match expected structure.\n";
        var_dump($schema);
    }

    // ---------------------------------------------------------------------
    // Test 2: Validation of a Valid DTO (Zero Violations Expected)
    // ---------------------------------------------------------------------
    $validDto = new JobApplicationDto(
        fullName: 'Oussama Chajii',
        email: 'oussama@example.com',
        coverLetter: 'I am highly passionate about backend engineering with Symfony and building modern AI-assisted workflows.',
        expectedSalary: 92000,
    );

    $violations = $validator->validate($validDto);
    if (empty($violations)) {
        echo "✅ \033[32mTest 2 Passed:\033[0m AttributeValidator cleanly passes valid DTO.\n";
        $passed++;
    } else {
        echo "❌ \033[31mTest 2 Failed:\033[0m Unexpected violations on valid DTO: " . json_encode($violations) . "\n";
    }

    // ---------------------------------------------------------------------
    // Test 3: Validation of MinLength Violations
    // ---------------------------------------------------------------------
    $shortDto = new JobApplicationDto(
        fullName: 'Al', // min is 3
        email: 'al@example.com',
        coverLetter: 'Too short', // min is 20
        expectedSalary: null,
    );

    $violations = $validator->validate($shortDto);
    if (isset($violations['fullName']) && isset($violations['coverLetter'])) {
        echo "✅ \033[32mTest 3 Passed:\033[0m AttributeValidator caught MinLength constraint violations.\n";
        $passed++;
    } else {
        echo "❌ \033[31mTest 3 Failed:\033[0m Expected MinLength violations not caught.\n";
        var_dump($violations);
    }

    // ---------------------------------------------------------------------
    // Test 4: Validation of Required Fields
    // ---------------------------------------------------------------------
    $emptyDto = new JobApplicationDto(
        fullName: '   ', // blank string
        email: '',
        coverLetter: 'This is a valid length cover letter over twenty characters.',
        expectedSalary: null,
    );

    $violations = $validator->validate($emptyDto);
    if (isset($violations['fullName'])) {
        echo "✅ \033[32mTest 4 Passed:\033[0m AttributeValidator caught required field violations on whitespace.\n";
        $passed++;
    } else {
        echo "❌ \033[31mTest 4 Failed:\033[0m Empty required fields were not flagged.\n";
        var_dump($violations);
    }

    // ---------------------------------------------------------------------
    // Summary
    // ---------------------------------------------------------------------
    echo "\n--------------------------------------------------------\n";
    if ($passed === $total) {
        echo "\033[1;32m🎉 ALL $passed/$total TESTS PASSED! YOU MASTERED ATTRIBUTES & REFLECTION.\033[0m\n";
    } else {
        echo "\033[1;31m⚠️ $passed/$total tests passed. Check the failures above.\033[0m\n";
    }
    echo "--------------------------------------------------------\n\n";
}

// Execute tests
runTests();
