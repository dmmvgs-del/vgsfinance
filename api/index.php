<?php
// =========================================================================
// VGS Finance & Loans - Hostinger PHP MySQL API Router (/api/*)
// Mirrors the Node/Express API for Shared Hosting (Apache + PHP + MySQL)
// =========================================================================
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$host = '127.0.0.1';
$dbname = 'u218019073_Vgsfinance';
$user = 'u218019073_Vgsfinance';
$pass = 'Vgsfinance@123';

function jsonOut($data, $code = 200) {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function getBody() {
    $raw = file_get_contents('php://input');
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

// Move the existing employee logins into the directory once. Never recreate
// a deleted account or override a changed password, role or suspended status.
function migrateEmployeeDirectory(PDO $pdo) {
    $pdo->exec("CREATE TABLE IF NOT EXISTS app_migrations (migration_key VARCHAR(100) PRIMARY KEY) ENGINE=InnoDB");
    $key = 'employee_directory_v1';
    $done = $pdo->prepare("SELECT 1 FROM app_migrations WHERE migration_key = ?");
    $done->execute([$key]);
    if ($done->fetchColumn()) return;

    $employees = [
        [
            'id' => 'ADM-002',
            'username' => 'officer1',
            'fullName' => 'Rajesh Sharma (Senior Credit Officer)',
            'email' => 'rajesh.sharma@vgsfinance.com',
            'role' => 'LOAN_OFFICER',
            'permissions' => ['LEAD_MANAGEMENT', 'LOAN_ROUTING', 'FOLLOW_UP_MANAGE'],
            'password' => 'officer123'
        ],
        [
            'id' => 'ADM-003',
            'username' => 'manager1',
            'fullName' => 'Kavitha Reddy (Credit Approval Manager)',
            'email' => 'kavitha.reddy@vgsfinance.com',
            'role' => 'CREDIT_MANAGER',
            'permissions' => ['LEAD_MANAGEMENT', 'LOAN_ROUTING', 'BANK_ASSIGN', 'REPORTS_ACCESS'],
            'password' => 'manager123'
        ]
    ];
    $columns = $pdo->query('SHOW COLUMNS FROM admin_users')->fetchAll(PDO::FETCH_COLUMN);
    $passCol = in_array('passwordHash', $columns, true) ? 'passwordHash' : 'password';
    $pdo->beginTransaction();
    try {
        $claim = $pdo->prepare("INSERT IGNORE INTO app_migrations (migration_key) VALUES (?)");
        $claim->execute([$key]);
        if ($claim->rowCount()) {
            $exists = $pdo->prepare("SELECT 1 FROM admin_users WHERE id = ? OR LOWER(username) = ? OR LOWER(email) = ? LIMIT 1");
            $insert = $pdo->prepare("INSERT INTO admin_users (id, username, fullName, email, role, permissions, isActive, $passCol)
                VALUES (?, ?, ?, ?, ?, ?, 1, ?)");
            foreach ($employees as $employee) {
                $exists->execute([$employee['id'], $employee['username'], $employee['email']]);
                if ($exists->fetchColumn()) continue;
                $insert->execute([$employee['id'], $employee['username'], $employee['fullName'], $employee['email'],
                    $employee['role'], json_encode($employee['permissions']), password_hash($employee['password'], PASSWORD_DEFAULT)]);
            }
        }
        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack();
        throw $e;
    }
}

function ensureSchema(PDO $pdo) {
    $pdo->exec("CREATE TABLE IF NOT EXISTS lead_sequences (
        lead_year INT PRIMARY KEY,
        last_number INT NOT NULL
    ) ENGINE=InnoDB");

    // Ensure customer_documents table exists
    $pdo->exec("CREATE TABLE IF NOT EXISTS `customer_documents` (
        `id` VARCHAR(255) NOT NULL PRIMARY KEY,
        `leadId` VARCHAR(255) DEFAULT NULL,
        `customerId` VARCHAR(255) DEFAULT NULL,
        `customerName` VARCHAR(255) NOT NULL,
        `phone` VARCHAR(255) NOT NULL,
        `documentType` VARCHAR(255) NOT NULL,
        `fileName` VARCHAR(255) NOT NULL,
        `fileType` VARCHAR(255) DEFAULT NULL,
        `fileSize` INT DEFAULT NULL,
        `fileData` LONGTEXT NOT NULL,
        `employeeVisible` TINYINT(1) DEFAULT 0,
        `reviewedByAdmin` VARCHAR(255) DEFAULT NULL,
        `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

    // Ensure leads.notes and employee verification columns exist
    try {
        $cols = $pdo->query("SHOW COLUMNS FROM `leads`")->fetchAll(PDO::FETCH_COLUMN);
        if (!in_array('assignedTo', $cols)) $pdo->exec("ALTER TABLE leads ADD COLUMN assignedTo VARCHAR(255) DEFAULT NULL");
        if (!in_array('assignedEmployeeId', $cols)) $pdo->exec("ALTER TABLE leads ADD COLUMN assignedEmployeeId VARCHAR(255) DEFAULT NULL");
        if (!in_array('notes', $cols)) $pdo->exec("ALTER TABLE `leads` ADD COLUMN `notes` TEXT DEFAULT NULL");
        if (!in_array('verificationStatus', $cols)) $pdo->exec("ALTER TABLE `leads` ADD COLUMN `verificationStatus` VARCHAR(60) DEFAULT 'PENDING_VERIFICATION'");
        if (!in_array('employeeRecommendation', $cols)) $pdo->exec("ALTER TABLE `leads` ADD COLUMN `employeeRecommendation` VARCHAR(60) DEFAULT 'NONE'");
        if (!in_array('employeeRemarks', $cols)) $pdo->exec("ALTER TABLE `leads` ADD COLUMN `employeeRemarks` TEXT DEFAULT NULL");
        if (!in_array('eligibilityStatus', $cols)) $pdo->exec("ALTER TABLE `leads` ADD COLUMN `eligibilityStatus` VARCHAR(40) DEFAULT 'PENDING'");
        if (!in_array('verifiedBy', $cols)) $pdo->exec("ALTER TABLE `leads` ADD COLUMN `verifiedBy` VARCHAR(255) DEFAULT NULL");
        if (!in_array('verifiedAt', $cols)) $pdo->exec("ALTER TABLE `leads` ADD COLUMN `verifiedAt` VARCHAR(40) DEFAULT NULL");
    } catch (Exception $e) {}

    // Ensure customer_documents verification columns exist
    try {
        $dcols = $pdo->query("SHOW COLUMNS FROM `customer_documents`")->fetchAll(PDO::FETCH_COLUMN);
        if (!in_array('verificationStatus', $dcols)) $pdo->exec("ALTER TABLE `customer_documents` ADD COLUMN `verificationStatus` VARCHAR(40) DEFAULT 'PENDING'");
        if (!in_array('verificationRemarks', $dcols)) $pdo->exec("ALTER TABLE `customer_documents` ADD COLUMN `verificationRemarks` TEXT DEFAULT NULL");
        if (!in_array('verifiedBy', $dcols)) $pdo->exec("ALTER TABLE `customer_documents` ADD COLUMN `verifiedBy` VARCHAR(255) DEFAULT NULL");
    } catch (Exception $e) {}

    // Ensure admin_users.permissions column exists
    try {
        $acols = $pdo->query("SHOW COLUMNS FROM `admin_users`")->fetchAll(PDO::FETCH_COLUMN);
        if (!in_array('permissions', $acols)) {
            $pdo->exec("ALTER TABLE `admin_users` ADD COLUMN `permissions` TEXT DEFAULT NULL");
        }
    } catch (Exception $e) {}


    // Ensure customers.passwordHash & loans.emisPaid / lastPaymentDate exist
    try {
        $ccols = $pdo->query("SHOW COLUMNS FROM `customers`")->fetchAll(PDO::FETCH_COLUMN);
        if (!in_array('passwordHash', $ccols)) {
            $pdo->exec("ALTER TABLE `customers` ADD COLUMN `passwordHash` VARCHAR(255) DEFAULT NULL");
        }
        $lcols = $pdo->query("SHOW COLUMNS FROM `loans`")->fetchAll(PDO::FETCH_COLUMN);
        if (!in_array('emisPaid', $lcols)) {
            $pdo->exec("ALTER TABLE `loans` ADD COLUMN `emisPaid` INT DEFAULT 0");
        }
        if (!in_array('lastPaymentDate', $lcols)) {
            $pdo->exec("ALTER TABLE `loans` ADD COLUMN `lastPaymentDate` VARCHAR(64) DEFAULT NULL");
        }
    } catch (Exception $e) {}

    // Ensure School Funding & Insurance categories + products exist
    try {
        $pdo->exec("INSERT INTO `categories` (`id`, `name`, `icon`, `description`) VALUES ('cat-school-funding', 'School & Education Funding Loan', '🏫', 'Dedicated infrastructure, campus expansion, smart-classroom, and institutional funding for schools & colleges.') ON DUPLICATE KEY UPDATE `name`=VALUES(`name`)");
        $pdo->exec("INSERT INTO `categories` (`id`, `name`, `icon`, `description`) VALUES ('cat-insurance', 'Insurance & Wealth Protection', '🛡️', 'Comprehensive Term Life, Health Insurance, Motor Cover, and Loan Shield protection plans.') ON DUPLICATE KEY UPDATE `name`=VALUES(`name`)");
        $pdo->exec("INSERT INTO `products` (`id`, `categoryId`, `name`, `tagline`, `interestRate`, `minAmount`, `maxAmount`, `minTenure`, `maxTenure`, `processingFee`, `eligibility`, `documentsRequired`, `features`) VALUES ('prod-school-funding', 'cat-school-funding', 'VGS School & Campus Funding Loan', 'Infrastructure, smart classrooms, buses, and expansion loans for schools & trusts', 9.75, 500000, 50000000, 24, 180, '1.0% + GST', '{\"minAge\":25,\"maxAge\":65,\"minIncome\":100000,\"employmentType\":\"Educational Trust / Society / School Management\",\"minCibilScore\":700}', '[\"Trust Deed / Society Registration\",\"School Affiliation / Recognition Certificate\",\"3 Years Audited Financials\",\"12 Months Bank Statement\"]', '[\"Funding up to ₹5 Crores\",\"Moratorium up to 12 months\",\"Low institutional rates\"]') ON DUPLICATE KEY UPDATE `name`=VALUES(`name`)");
        $pdo->exec("INSERT INTO `products` (`id`, `categoryId`, `name`, `tagline`, `interestRate`, `minAmount`, `maxAmount`, `minTenure`, `maxTenure`, `processingFee`, `eligibility`, `documentsRequired`, `features`) VALUES ('prod-insurance-shield', 'cat-insurance', 'VGS Insurance & Wealth Protection', 'Term Life, Comprehensive Health, Motor & Loan Shield Protection Plans', 0.0, 100000, 100000000, 12, 360, 'Zero Fee', '{\"minAge\":18,\"maxAge\":65,\"minIncome\":15000,\"employmentType\":\"Salaried / Self-Employed / Families\",\"minCibilScore\":0}', '[\"Aadhaar Card & PAN Card\",\"Age Proof\",\"Nominee Details\"]', '[\"Instant Digital Policy\",\"Cashless Hospitalization\",\"Loan Liability Protection\"]') ON DUPLICATE KEY UPDATE `name`=VALUES(`name`)");

        // One-time cleanup so DB & Admin contain ONLY the exact 18 canonical loan categories & products
        $syncChk = $pdo->prepare("SELECT `key` FROM `website_contents` WHERE `key`='sync_18_loans_v1' LIMIT 1");
        $syncChk->execute();
        if (!$syncChk->fetch()) {
            $pdo->exec("DELETE FROM `products` WHERE `id` NOT IN ('prod-personal-express','prod-business-growth','prod-home-prime','prod-car-express','prod-gold-instant','prod-education-global','prod-mortgage-prime','prod-lap-prime','prod-prof-ca','prod-doctor-med','prod-equip-mfg','prod-cv-fleet','prod-wc-revolving','prod-sep-prime','prod-ce-heavy','prod-school-funding','prod-insurance-shield','prod-other-bt')");
            $pdo->exec("DELETE FROM `categories` WHERE `id` NOT IN ('cat-personal','cat-business','cat-home','cat-car','cat-gold','cat-education','cat-mortgage','cat-lap','cat-professional','cat-doctor','cat-equipment','cat-commercial-vehicle','cat-working-capital','cat-sep','cat-construction-equipment','cat-school-funding','cat-insurance','cat-other')");
            $pdo->prepare("INSERT INTO `website_contents` (`key`,`section`,`title`,`content`,`lastUpdatedBy`,`createdAt`,`updatedAt`) VALUES ('sync_18_loans_v1','system','18 Loans Canonical Sync','{\"count\":18}','System',NOW(),NOW())")->execute();
        }

        // One-time sync of exact user-side loan names & content into MySQL products & categories
        $namesChk = $pdo->prepare("SELECT `key` FROM `website_contents` WHERE `key`='sync_18_names_v2' LIMIT 1");
        $namesChk->execute();
        if (!$namesChk->fetch()) {
            $canonicalLoans = [
                ['prod-personal-express', 'cat-personal', 'Personal Loan', 'Pan-India personal loans (min ₹12K salary, bank credit only) from ₹1,00,000 to ₹1 Crore.', 10.5, 100000, 10000000],
                ['prod-business-growth', 'cat-business', 'Business Loan', 'Collateral-free trade financing, inventory restocking, and retail enterprise expansion.', 11.5, 200000, 5000000],
                ['prod-home-prime', 'cat-home', 'Home Loan', 'Competitive housing purchase, flat construction, and plot loan solutions with tax benefits.', 8.4, 500000, 15000000],
                ['prod-car-express', 'cat-car', 'Car Loan', 'Fast-track financing for new and pre-owned personal cars with dealer tie-up discounts.', 8.85, 100000, 5000000],
                ['prod-gold-instant', 'cat-gold', 'Gold Loan', 'Instant 15-minute cash or NEFT against gold jewelry with bank locker grade security.', 8.5, 25000, 3000000],
                ['prod-education-global', 'cat-education', 'Education Loan', '100% course fee and living costs coverage for university studies in India and 30+ countries.', 9.25, 200000, 10000000],
                ['prod-mortgage-prime', 'cat-mortgage', 'Mortgage Loan', 'Structured high-ticket real estate mortgage lines against residential or commercial assets.', 9.0, 1000000, 50000000],
                ['prod-lap-prime', 'cat-lap', 'Loan Against Property (LAP)', 'Unlock locked equity from your residential or commercial real estate at lower rates.', 9.15, 500000, 30000000],
                ['prod-prof-ca', 'cat-professional', 'Professional Loan', 'Unsecured customized credit lines for practicing Chartered Accountants, CS, and Architects.', 10.75, 200000, 4000000],
                ['prod-doctor-med', 'cat-doctor', 'Doctor Loan', 'Pre-approved high-ticket funding for Doctors, Dentists, and Surgeons for clinic expansion.', 9.99, 200000, 7500000],
                ['prod-equip-mfg', 'cat-equipment', 'Equipment Loan', 'Finance industrial machinery, diagnostic systems, and manufacturing plant tools.', 10.95, 500000, 30000000],
                ['prod-cv-fleet', 'cat-commercial-vehicle', 'Commercial Vehicle Loan', 'Affordable financing for heavy trucks, buses, tippers, tankers, and light commercial vehicles.', 10.5, 300000, 15000000],
                ['prod-wc-revolving', 'cat-working-capital', 'Working Capital Loan', 'Revolving Cash Credit (CC) and Overdraft (OD) to maintain business liquidity and inventory.', 11.25, 500000, 50000000],
                ['prod-sep-prime', 'cat-sep', 'Self-Employed Professional Loan', 'Quick unsecured funding for independent consultants, engineers, tech leads, and designers.', 11.75, 100000, 3000000],
                ['prod-ce-heavy', 'cat-construction-equipment', 'Construction Equipment Loan', 'Asset loans for excavators, road rollers, cranes, backhoe loaders, and heavy earthmovers.', 10.75, 1000000, 50000000],
                ['prod-school-funding', 'cat-school-funding', 'School Funding Loan', 'Institutional financing for K-12 schools, smart classrooms, science labs, and school bus fleets.', 9.75, 500000, 100000000],
                ['prod-insurance-shield', 'cat-insurance', 'Insurance', 'Term Life, Cashless Health, Motor Zero-Dep, and Loan & Property Protection plans.', 0.0, 100000, 50000000],
                ['prod-other-bt', 'cat-other', 'Other Financial Products', 'Debt consolidation, balance transfers with top-up, microfinance, and bespoke credit products.', 9.75, 100000, 10000000]
            ];
            $upProd = $pdo->prepare("UPDATE `products` SET `name`=?, `tagline`=?, `interestRate`=?, `minAmount`=?, `maxAmount`=? WHERE `id`=?");
            $upCat = $pdo->prepare("UPDATE `categories` SET `name`=?, `description`=? WHERE `id`=?");
            foreach ($canonicalLoans as $cl) {
                $upProd->execute([$cl[2], $cl[3], $cl[4], $cl[5], $cl[6], $cl[0]]);
                $upCat->execute([$cl[2], $cl[3], $cl[1]]);
            }
            $pdo->prepare("INSERT INTO `website_contents` (`key`,`section`,`title`,`content`,`lastUpdatedBy`,`createdAt`,`updatedAt`) VALUES ('sync_18_names_v2','system','18 Loans Exact Names Sync','{\"count\":18}','System',NOW(),NOW())")->execute();
        }
    } catch (Exception $e) {}

    // Dedicated block for sub_loans table & seeding
    try {
        // Ensure sub_loans table exists & seed all Related Specialized Loan Options
        $pdo->exec("CREATE TABLE IF NOT EXISTS `sub_loans` (
            `id` VARCHAR(64) PRIMARY KEY,
            `productId` VARCHAR(64) NOT NULL,
            `categoryId` VARCHAR(64) NOT NULL,
            `parentLoanName` VARCHAR(255) NOT NULL,
            `title` VARCHAR(255) NOT NULL,
            `icon` VARCHAR(32) DEFAULT '💳',
            `tag` VARCHAR(120) DEFAULT 'SPECIALIZED VARIANT',
            `description` TEXT,
            `rate` VARCHAR(80) DEFAULT 'From 9.50% p.a.',
            `sanctionLimit` VARCHAR(100) DEFAULT 'Up to ₹ 50 Lakhs',
            `tenure` VARCHAR(100) DEFAULT '12 - 60 Months',
            `defaultAmount` DOUBLE DEFAULT 500000,
            `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

        $subCount = (int)$pdo->query("SELECT COUNT(*) FROM `sub_loans`")->fetchColumn();
        if ($subCount === 0) {
            $seedSubs = [
                ['SUB-HOME-01', 'prod-home-prime', 'cat-home', 'Home Loan', 'New Flat & Villa Purchase Loan', '🏡', 'READY & UNDER-CONSTRUCTION', 'Funding for ready-to-move apartments, independent houses, gated communities, and builder flats.', 'From 8.40% p.a.', 'Up to ₹ 1.5 Crores', 'Up to 30 Years', 3500000],
                ['SUB-HOME-02', 'prod-home-prime', 'cat-home', 'Home Loan', 'Plot Purchase & Construction Loan', '🏗️', 'COMPOSITE HOUSING', 'Composite loan to buy approved residential plots and construct your custom architect-designed home.', 'From 8.65% p.a.', 'Up to ₹ 1 Crore', 'Up to 25 Years', 2500000],
                ['SUB-HOME-03', 'prod-home-prime', 'cat-home', 'Home Loan', 'Home Renovation & Extension Loan', '🔨', 'INTERIORS & UPGRADES', 'Funds for interior design, floor extension, modular kitchens, solar roof installation, and home repairs.', 'From 8.75% p.a.', 'Up to ₹ 35 Lakhs', 'Up to 15 Years', 1000000],
                ['SUB-HOME-04', 'prod-home-prime', 'cat-home', 'Home Loan', 'Home Loan Balance Transfer + Top-Up', '🔄', 'LOWER YOUR EXISTING EMI', 'Switch your high-interest existing home loan from other banks and unlock additional low-cost top-up cash.', 'From 8.35% p.a.', 'Up to ₹ 2 Crores', 'Up to 30 Years', 4000000],
                ['SUB-PERS-01', 'prod-personal-express', 'cat-personal', 'Personal Loan', 'Instant Cash Personal Loan', '⚡', '2-HR DISBURSAL', 'Unsecured emergency cash for salaried employees credited directly to your bank account.', 'From 10.50% p.a.', '₹ 1L – ₹ 1 Cr', '12 - 60 Months', 500000],
                ['SUB-PERS-02', 'prod-personal-express', 'cat-personal', 'Personal Loan', 'Wedding & Family Celebration Loan', '💍', 'ZERO COLLATERAL', 'Tailored financing for wedding venues, jewelry, catering, and family milestone celebrations.', 'From 10.75% p.a.', 'Up to ₹ 25 Lakhs', '12 - 60 Months', 800000],
                ['SUB-PERS-03', 'prod-personal-express', 'cat-personal', 'Personal Loan', 'Holiday & Vacation Travel Loan', '✈️', 'EASY MONTHLY EMIS', 'Cover international flights, hotel bookings, and family tour packages with instant digital approval.', 'From 11.00% p.a.', 'Up to ₹ 10 Lakhs', '12 - 48 Months', 300000],
                ['SUB-PERS-04', 'prod-personal-express', 'cat-personal', 'Personal Loan', 'Debt Consolidation & Credit Card Balance Loan', '💳', 'SAVE ON HIGH APR', 'Combine multiple credit card dues and small loans into one single affordable monthly EMI.', 'From 10.50% p.a.', 'Up to ₹ 30 Lakhs', '12 - 60 Months', 600000],
                ['SUB-BUS-01', 'prod-business-growth', 'cat-business', 'Business Loan', 'Unsecured Business Working Capital', '💼', 'NO PROPERTY MORTGAGE', 'Fast collateral-free funding for inventory restocking, vendor payments, and retail expansion.', 'From 11.50% p.a.', 'Up to ₹ 50 Lakhs', '12 - 48 Months', 1500000],
                ['SUB-BUS-02', 'prod-business-growth', 'cat-business', 'Business Loan', 'Revolving Cash Credit (CC) & Overdraft (OD)', '📈', 'PAY ONLY ON USED LIMIT', 'Flexible credit line where interest is charged strictly on utilized daily funds.', 'From 11.25% p.a.', 'Up to ₹ 5 Crores', '12 Months (Renewable)', 2500000],
                ['SUB-BUS-03', 'prod-business-growth', 'cat-business', 'Business Loan', 'MSME Machinery & Enterprise Expansion Loan', '🏭', 'CGTMSE ELIGIBLE', 'Government-backed MSME growth capital for plant setup, automation, and capacity scaling.', 'From 10.95% p.a.', 'Up to ₹ 2 Crores', '12 - 84 Months', 3000000],
                ['SUB-BUS-04', 'prod-business-growth', 'cat-business', 'Business Loan', 'GST Invoice Trade Financing', '🧾', 'BASED ON GST TURNOVER', 'Instant credit line sanctioned purely on your monthly GSTR-3B filings and banking turnover.', 'From 11.75% p.a.', 'Up to ₹ 75 Lakhs', '12 - 36 Months', 1200000],
                ['SUB-EDU-01', 'prod-education-global', 'cat-education', 'Education Loan', 'Overseas Higher Education Loan (USA, UK, Canada, Australia)', '🌍', '100% TUITION + LIVING', 'Comprehensive international study financing covering university tuition, visa, airfare, and living expenses.', 'From 9.25% p.a.', 'Up to ₹ 1 Crore', 'Up to 15 Years', 3000000],
                ['SUB-EDU-02', 'prod-education-global', 'cat-education', 'Education Loan', 'Domestic Premier Institute Loan (IITs, IIMs, AIIMS, BITS)', '🎓', 'ZERO COLLATERAL', 'Special scholar loan for top-ranked Indian universities with preferential interest rates.', 'From 8.75% p.a.', 'Up to ₹ 40 Lakhs', 'Up to 15 Years', 1500000],
                ['SUB-EDU-03', 'prod-education-global', 'cat-education', 'Education Loan', 'Executive MBA & Tech Certification Loan', '💻', 'WORKING PROFESSIONALS', 'Skill-upgrade financing for executive programs, AI/ML bootcamps, and management diplomas.', 'From 9.50% p.a.', 'Up to ₹ 25 Lakhs', '12 - 84 Months', 800000],
                ['SUB-EDU-04', 'prod-education-global', 'cat-education', 'Education Loan', 'Aviation, Pilot & Commercial Training Loan', '✈️', 'SPECIALIZED CAREERS', 'Dedicated funding for CPL flight training, maritime courses, and specialized medical fellowships.', 'From 9.75% p.a.', 'Up to ₹ 60 Lakhs', 'Up to 12 Years', 2500000],
                ['SUB-LAP-01', 'prod-lap-prime', 'cat-lap', 'Loan Against Property (LAP)', 'Residential Property Mortgage Loan (LAP)', '🏠', 'UP TO 75% MARKET VALUE', 'Unlock high-value liquidity against your self-occupied or rented residential flat or house.', 'From 9.15% p.a.', 'Up to ₹ 3 Crores', 'Up to 15 Years', 3500000],
                ['SUB-LAP-02', 'prod-lap-prime', 'cat-lap', 'Loan Against Property (LAP)', 'Commercial Property & Office Space Mortgage', '🏢', 'BUSINESS EXPANSION', 'Mortgage your shop, showroom, or office suite to raise low-cost capital for business growth.', 'From 9.35% p.a.', 'Up to ₹ 5 Crores', 'Up to 15 Years', 5000000],
                ['SUB-LAP-03', 'prod-lap-prime', 'cat-lap', 'Loan Against Property (LAP)', 'Industrial Plot, Factory & Warehouse LAP', '🏭', 'INDUSTRIAL ASSETS', 'High-ticket funding secured against industrial sheds, godowns, and manufacturing premises.', 'From 9.50% p.a.', 'Up to ₹ 5 Crores', 'Up to 12 Years', 7500000],
                ['SUB-LAP-04', 'prod-lap-prime', 'cat-lap', 'Loan Against Property (LAP)', 'Lease Rental Discounting (LRD)', '📜', 'AGAINST RENT RECEIVABLES', 'Term loan against future rental cashflows from commercial properties leased to corporates/banks.', 'From 8.95% p.a.', 'Up to ₹ 10 Crores', 'Up to 15 Years', 10000000],
                ['SUB-CAR-01', 'prod-car-express', 'cat-car', 'Car Loan', 'New Car Purchase Loan', '🚗', 'UP TO 95% ON-ROAD', 'Drive home your new sedan, SUV, or hatchback with instant dealer-tie-up sanction.', 'From 8.85% p.a.', 'Up to ₹ 50 Lakhs', '12 - 84 Months', 1000000],
                ['SUB-CAR-02', 'prod-car-express', 'cat-car', 'Car Loan', 'Certified Pre-Owned Used Car Loan', '🚘', 'FAST VALUATION', 'Hassle-free financing for quality verified used cars up to 80% of valuation.', 'From 10.25% p.a.', 'Up to ₹ 25 Lakhs', '12 - 60 Months', 600000],
                ['SUB-CAR-03', 'prod-car-express', 'cat-car', 'Car Loan', 'Green Electric Vehicle (EV) Car Loan', '⚡', 'GREEN RATE DISCOUNT', 'Preferential eco-friendly interest rates for Tata EV, MG, Hyundai, and BYD electric cars.', 'From 8.50% p.a.', 'Up to ₹ 50 Lakhs', '12 - 84 Months', 1500000],
                ['SUB-CAR-04', 'prod-car-express', 'cat-car', 'Car Loan', 'Two-Wheeler & Superbike Loan', '🏍️', 'INSTANT APPROVAL', 'Quick financing for commuter scooters, motorcycles, and premium superbikes.', 'From 9.99% p.a.', 'Up to ₹ 10 Lakhs', '12 - 48 Months', 200000],
                ['SUB-GOLD-01', 'prod-gold-instant', 'cat-gold', 'Gold Loan', 'Instant 15-Minute Gold Loan', '🪙', 'MAX PER GRAM VALUE', 'Walk in with gold ornaments and get instant NEFT/RTGS credit within 15 minutes.', 'From 8.50% p.a.', 'Up to ₹ 30 Lakhs', '3 - 36 Months', 300000],
                ['SUB-GOLD-02', 'prod-gold-instant', 'cat-gold', 'Gold Loan', 'Doorstep VIP Gold Evaluation Loan', '🏠', 'HOME VISIT SERVICE', 'Certified appraiser visits your home with sealed GPS-tracked vault transport.', 'From 8.75% p.a.', 'Up to ₹ 50 Lakhs', '6 - 24 Months', 500000],
                ['SUB-GOLD-03', 'prod-gold-instant', 'cat-gold', 'Gold Loan', 'Gold Overdraft Credit Line (Pay-Per-Use)', '💳', 'ZERO IDLE INTEREST', 'Keep gold pledged and withdraw/repay anytime via UPI/NetBanking; pay only for days used.', 'From 9.00% p.a.', 'Up to ₹ 25 Lakhs', '12 Months', 400000],
                ['SUB-GOLD-04', 'prod-gold-instant', 'cat-gold', 'Gold Loan', 'Bullet Repayment Gold Loan', '📅', 'PAY AT MATURITY', 'Pay zero monthly EMIs and settle principal + interest together at loan closure.', 'From 8.90% p.a.', 'Up to ₹ 20 Lakhs', '6 - 12 Months', 250000],
                ['SUB-DOC-01', 'prod-doctor-med', 'cat-doctor', 'Doctor Loan', 'Doctor & Clinic Practice Loan', '🩺', 'FOR DOCTORS & DENTISTS', 'High-ticket unsecured capital for MBBS, MD, MS, BDS practitioners to establish or expand private clinics.', 'From 9.99% p.a.', 'Up to ₹ 75 Lakhs', '12 - 84 Months', 2000000],
                ['SUB-DOC-02', 'prod-doctor-med', 'cat-doctor', 'Doctor Loan', 'Medical Equipment & Diagnostic Loan', '🔬', '85% INVOICE FUNDING', 'Equipment financing for MRI, CT Scan, X-Ray, ultrasound, dental chairs, and pathology lab setups.', 'From 10.25% p.a.', 'Up to ₹ 2 Crores', '12 - 84 Months', 2500000],
                ['SUB-DOC-03', 'prod-doctor-med', 'cat-doctor', 'Doctor Loan', 'Emergency Medical Treatment Loan', '🚑', 'FAST 2-HR CLEARANCE', 'Immediate funds for urgent hospital admissions, surgeries, critical care, and medical procedures.', 'From 9.50% p.a.', 'Up to ₹ 15 Lakhs', '12 - 48 Months', 300000],
                ['SUB-DOC-04', 'prod-doctor-med', 'cat-doctor', 'Doctor Loan', 'Health Insurance & Hospitalization Loan', '🛡️', 'COVERS DEDUCTIBLES', 'Financing for insurance co-pays, room rent upgrades, non-covered therapies, and post-discharge care.', 'From 9.00% p.a.', 'Up to ₹ 10 Lakhs', '12 - 36 Months', 200000],
                ['SUB-INS-01', 'prod-insurance-shield', 'cat-insurance', 'Insurance', 'Term & Life Insurance', '🛡️', 'FAMILY PROTECTION', 'High life cover with tax benefits under 80C and flexible payout options for family security.', 'From ₹490/mo', 'Up to ₹ 5 Crores', 'Up to Age 85', 5000000],
                ['SUB-INS-02', 'prod-insurance-shield', 'cat-insurance', 'Insurance', 'Comprehensive Health Insurance', '❤️', 'CASHLESS NETWORK', 'Individual and family floater plans covering hospitalization, day-care, and critical illnesses.', 'From ₹650/mo', 'Up to ₹ 1 Crore', 'Annual / Multi-Year', 1000000],
                ['SUB-INS-03', 'prod-insurance-shield', 'cat-insurance', 'Insurance', 'Motor & Vehicle Insurance', '🚗', 'ZERO DEPRECIATION', 'Instant digital policy issuance for cars, bikes, and commercial vehicles with cashless garages.', 'Custom Quote', '100% IDV Cover', '1 - 3 Years', 500000],
                ['SUB-INS-04', 'prod-insurance-shield', 'cat-insurance', 'Insurance', 'Loan & Property Protection Cover', '🏠', 'CREDIT SHIELD', 'Safeguard your home loan, business loan, or property against unforeseen risks and liabilities.', 'Single / EMI Add-on', 'Matches Loan Value', 'Matches Loan Tenure', 2000000],
                ['SUB-SCH-01', 'prod-school-funding', 'cat-school-funding', 'School Funding Loan', 'School Campus & Infrastructure Loan', '🏫', 'BUILDING & EXPANSION', 'Long-term institutional funding for school building construction, new blocks, and campus expansion.', 'From 9.75% p.a.', 'Up to ₹ 10 Crores', 'Up to 15 Years', 5000000],
                ['SUB-SCH-02', 'prod-school-funding', 'cat-school-funding', 'School Funding Loan', 'Smart Classrooms & Lab Equipment Loan', '💻', 'DIGITAL UPGRADATION', 'Finance digital smart boards, computer labs, science laboratories, and sports facilities.', 'From 10.25% p.a.', 'Up to ₹ 1 Crore', '12 - 60 Months', 1500000],
                ['SUB-SCH-03', 'prod-school-funding', 'cat-school-funding', 'School Funding Loan', 'School Bus & Transport Fleet Loan', '🚌', 'UP TO 90% FUNDING', 'Dedicated fleet financing for new school buses and student transport vans with easy EMIs.', 'From 9.95% p.a.', 'Up to ₹ 2 Crores', '12 - 60 Months', 2500000],
                ['SUB-SCH-04', 'prod-school-funding', 'cat-school-funding', 'School Funding Loan', 'Institutional Working Capital & Payroll Line', '📚', 'SEASONAL CASHFLOW', 'Flexible overdraft / working capital facility to manage term expenses and academic operations.', 'From 10.75% p.a.', 'Up to ₹ 1.5 Crores', '12 - 36 Months', 2000000]
            ];
            $insSub = $pdo->prepare("INSERT INTO `sub_loans` (`id`,`productId`,`categoryId`,`parentLoanName`,`title`,`icon`,`tag`,`description`,`rate`,`sanctionLimit`,`tenure`,`defaultAmount`) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)");
            foreach ($seedSubs as $ss) $insSub->execute($ss);
        }
    } catch (Exception $e) {}

    // Auto-seed `loans` table if empty so phpMyAdmin & Admin always show all VGS loans
    try {
        $loanCount = (int)$pdo->query("SELECT COUNT(*) FROM `loans`")->fetchColumn();
        if ($loanCount === 0) {
            $seedLoans = [
                ['LN-2026-001', 'LD-2026-101', 'CUST-101', 'Personal Loan', 300000, 10.50, 36, 'ACTIVE', '2026-11-01'],
                ['LN-2026-002', 'LD-2026-102', 'CUST-102', 'Business & MSME Loan', 2500000, 11.50, 60, 'ACTIVE', '2026-11-02'],
                ['LN-2026-003', 'LD-2026-106', 'CUST-105', 'Home & Housing Loan', 3800000, 8.40, 180, 'ACTIVE', '2026-11-03'],
                ['LN-2026-004', 'LD-2026-103', 'CUST-103', 'Gold Loan (Doorstep)', 500000, 8.50, 12, 'ACTIVE', '2026-11-04'],
                ['LN-2026-005', 'LD-2026-104', 'CUST-104', 'Car & Auto Finance', 800000, 8.85, 48, 'ACTIVE', '2026-11-05'],
                ['LN-2026-006', null, 'CUST-102', 'Loan Against Property (LAP)', 3500000, 9.15, 120, 'ACTIVE', '2026-11-06'],
                ['LN-2026-007', null, 'CUST-101', 'Doctor & Medical Loan', 1500000, 9.50, 60, 'ACTIVE', '2026-11-07'],
                ['LN-2026-008', null, 'CUST-104', 'School & Education Funding Loan', 2000000, 9.75, 84, 'ACTIVE', '2026-11-08'],
                ['LN-2026-009', null, 'CUST-103', 'Commercial Vehicle & Fleet Loan', 1800000, 10.50, 60, 'ACTIVE', '2026-11-09'],
                ['LN-2026-010', null, 'CUST-105', 'Insurance & Wealth Protection', 500000, 0.00, 120, 'ACTIVE', '2026-11-10']
            ];
            $stmt = $pdo->prepare("INSERT INTO `loans` (`id`,`leadId`,`customerId`,`loanType`,`amount`,`interestRate`,`tenureMonths`,`status`,`disbursalDate`) VALUES (?,?,?,?,?,?,?,?,?)");
            foreach ($seedLoans as $sl) {
                $stmt->execute($sl);
            }
        }
    } catch (Exception $e) {}
}

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $user, $pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
    ]);
    ensureSchema($pdo);
} catch (Exception $e) {
    jsonOut(['success' => false, 'message' => 'Database connection error: ' . $e->getMessage()], 500);
}

$method = $_SERVER['REQUEST_METHOD'];
$route = isset($_GET['route']) ? trim($_GET['route'], '/') : '';
if ($route === '') {
    $uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
    $route = trim(preg_replace('#^/api/?#', '', $uri), '/');
}
$parts = $route === '' ? [] : explode('/', $route);

if (in_array($route, ['auth/login', 'assignment-options', 'admin/users'], true)) {
    try {
        migrateEmployeeDirectory($pdo);
    } catch (Throwable $error) {
        error_log('Employee directory migration failed: ' . $error->getMessage());
        jsonOut(['success' => false, 'message' => 'Employee directory unavailable.'], 500);
    }
}

// Helper: decode JSON fields safely
function decodeJsonFields($row, $fields) {
    foreach ($fields as $f) {
        if (isset($row[$f]) && is_string($row[$f])) {
            $d = json_decode($row[$f], true);
            if ($d !== null) $row[$f] = $d;
        }
    }
    return $row;
}

// -------------------------------------------------------------------------
// 0. AUTHENTICATION (/api/auth/login, /api/auth/verify)
// -------------------------------------------------------------------------
if ($route === 'auth/login' && $method === 'POST') {
    $body = getBody();
    $identifier = strtolower(trim($body['username'] ?? $body['email'] ?? ''));
    $password = $body['password'] ?? '';

    try {
        $stmt = $pdo->prepare("SELECT * FROM `admin_users` WHERE (LOWER(`username`) = ? OR LOWER(`email`) = ?) AND `isActive` = 1 LIMIT 1");
        $stmt->execute([$identifier, $identifier]);
        $admin = $stmt->fetch();

        if ($admin) {
            $storedPass = $admin['passwordHash'] ?? $admin['password'] ?? '';
            // Upgrade legacy admin123 on ADM-001 if needed
            if ($admin['id'] === 'ADM-001' && $storedPass === 'admin123' && $password === 'VgsFin@2026') {
                $col = array_key_exists('passwordHash', $admin) ? 'passwordHash' : 'password';
                $pdo->prepare("UPDATE `admin_users` SET `$col` = ?, `email` = 'admin@vgsfinance.in' WHERE `id` = 'ADM-001'")->execute(['VgsFin@2026']);
                $storedPass = 'VgsFin@2026';
            }
            $hashed = !empty(password_get_info($storedPass)['algo']);
            if (is_string($password) && ($hashed ? password_verify($password, $storedPass) : $storedPass === $password)) {
                $perms = $admin['permissions'] ?? null;
                if (is_string($perms)) $perms = json_decode($perms, true);
                if (!is_array($perms)) {
                    $perms = $admin['role'] === 'SUPER_ADMIN'
                        ? ['ALL', 'LEAD_MANAGEMENT', 'LOAN_ROUTING', 'CATALOG_MANAGEMENT', 'REPORTS_ACCESS']
                        : ['LEAD_MANAGEMENT', 'LOAN_ROUTING', 'FOLLOW_UP_MANAGE'];
                }
                jsonOut([
                    'success' => true,
                    'message' => 'Admin authentication successful.',
                    'token' => 'vgs-auth-' . time() . '-' . bin2hex(random_bytes(4)),
                    'admin' => [
                        'id' => $admin['id'],
                        'username' => $admin['username'],
                        'name' => $admin['fullName'],
                        'email' => $admin['email'],
                        'role' => $admin['role'],
                        'permissions' => $perms
                    ]
                ]);
            }
        }
    } catch (Exception $e) {}

    // Fallback default Super Admin
    if (($identifier === 'admin' || $identifier === 'admin@vgsfinance.in') && $password === 'VgsFin@2026') {
        jsonOut([
            'success' => true,
            'message' => 'Admin authentication successful.',
            'token' => 'vgs-auth-' . time() . '-' . bin2hex(random_bytes(4)),
            'admin' => [
                'id' => 'ADM-001',
                'username' => 'admin',
                'name' => 'VGS Finance Administrator',
                'email' => 'admin@vgsfinance.in',
                'role' => 'SUPER_ADMIN',
                'permissions' => ['ALL', 'LEAD_MANAGEMENT', 'LOAN_ROUTING', 'CATALOG_MANAGEMENT', 'REPORTS_ACCESS']
            ]
        ]);
    }
    jsonOut(['success' => false, 'message' => 'Invalid credentials. Please verify your email and password.'], 401);
}

if ($route === 'auth/verify' && $method === 'GET') {
    jsonOut(['success' => true, 'valid' => true]);
}

// -------------------------------------------------------------------------
// 0B. CUSTOMER PORTAL AUTH, DASHBOARD & REPAYMENT (/api/customer/*, /api/loans/*/repay)
// -------------------------------------------------------------------------
if ($route === 'customer/register' && $method === 'POST') {
    $b = getBody();
    if (empty($b['fullName']) || empty($b['phone']) || empty($b['password'])) {
        jsonOut(['success' => false, 'message' => 'Full name, phone, and password are required.'], 400);
    }
    $phone = trim($b['phone']);
    $email = !empty($b['email']) ? strtolower(trim($b['email'])) : null;
    $chk = $pdo->prepare("SELECT * FROM `customers` WHERE `phone` = ? OR (`email` IS NOT NULL AND LOWER(`email`) = ?) LIMIT 1");
    $chk->execute([$phone, $email ?? '']);
    if ($chk->fetch()) {
        jsonOut(['success' => false, 'message' => 'Account already exists with this phone or email. Please login.'], 400);
    }
    $custId = 'CUST-' . substr((string)time(), -6);
    $pdo->prepare("INSERT INTO `customers` (`id`,`fullName`,`phone`,`email`,`passwordHash`,`city`,`employmentType`,`monthlyIncome`,`cibilScore`,`kycStatus`,`totalLoansEnquired`,`totalAmountEnquired`) VALUES (?,?,?,?,?,?,?,?,?,?,0,0)")
        ->execute([$custId, trim($b['fullName']), $phone, $email, $b['password'], $b['city'] ?? 'Hyderabad', $b['employmentType'] ?? 'Salaried', (float)($b['monthlyIncome'] ?? 35000), 745, 'PENDING']);
    $row = $pdo->prepare("SELECT * FROM `customers` WHERE `id`=?");
    $row->execute([$custId]);
    jsonOut(['success' => true, 'message' => 'Customer registered successfully.', 'token' => 'vgs-cust-' . time(), 'customer' => $row->fetch()], 201);
}

if ($route === 'customer/login' && $method === 'POST') {
    $b = getBody();
    $loginId = strtolower(trim($b['identifier'] ?? $b['email'] ?? $b['phone'] ?? ''));
    $pass = $b['password'] ?? '';
    $st = $pdo->prepare("SELECT * FROM `customers` WHERE LOWER(`phone`) = ? OR LOWER(`email`) = ? LIMIT 1");
    $st->execute([$loginId, $loginId]);
    $cust = $st->fetch();
    if ($cust && (($cust['passwordHash'] ?? '') === $pass || (empty($cust['passwordHash']) && $pass === 'customer123'))) {
        jsonOut(['success' => true, 'message' => 'Login successful.', 'token' => 'vgs-cust-' . time(), 'customer' => $cust]);
    }
    jsonOut(['success' => false, 'message' => 'Invalid email/phone or password.'], 401);
}

if ($parts[0] === 'customer' && !empty($parts[1]) && ($parts[2] ?? '') === 'dashboard' && $method === 'GET') {
    $cid = $parts[1];
    $st = $pdo->prepare("SELECT * FROM `customers` WHERE `id`=? LIMIT 1");
    $st->execute([$cid]);
    $cust = $st->fetch();
    if (!$cust) jsonOut(['success' => false, 'message' => 'Customer not found.'], 404);

    $lst = $pdo->prepare("SELECT * FROM `leads` WHERE `customerId`=? OR `phone`=? ORDER BY `createdAt` DESC");
    $lst->execute([$cust['id'], $cust['phone']]);
    $leads = $lst->fetchAll();
    foreach ($leads as &$l) {
        $f = $pdo->prepare("SELECT * FROM `follow_ups` WHERE `leadId`=? ORDER BY `createdAt` DESC");
        $f->execute([$l['id']]);
        $l['followUps'] = $f->fetchAll();
    }

    $dst = $pdo->prepare("SELECT * FROM `customer_documents` WHERE `customerId`=? OR `phone`=? ORDER BY `createdAt` DESC");
    $dst->execute([$cust['id'], $cust['phone']]);
    $docs = $dst->fetchAll();

    $lnst = $pdo->prepare("SELECT * FROM `loans` WHERE `customerId`=? ORDER BY `createdAt` DESC");
    $lnst->execute([$cust['id']]);
    $loans = $lnst->fetchAll();

    jsonOut(['success' => true, 'data' => ['customer' => $cust, 'leads' => $leads, 'documents' => $docs, 'loans' => $loans]]);
}

if ($parts[0] === 'loans' && !empty($parts[1]) && ($parts[2] ?? '') === 'repay' && $method === 'POST') {
    $lid = $parts[1];
    $st = $pdo->prepare("SELECT * FROM `loans` WHERE `id`=? LIMIT 1");
    $st->execute([$lid]);
    $loan = $st->fetch();
    if (!$loan) jsonOut(['success' => false, 'message' => 'Loan not found.'], 404);

    $nextPaid = (int)($loan['emisPaid'] ?? 0) + 1;
    $newStatus = $nextPaid >= (int)($loan['tenureMonths'] ?? 12) ? 'CLOSED' : 'ACTIVE';
    $paidDate = date('Y-m-d');
    $pdo->prepare("UPDATE `loans` SET `emisPaid`=?, `lastPaymentDate`=?, `status`=? WHERE `id`=?")
        ->execute([$nextPaid, $paidDate, $newStatus, $lid]);

    $st->execute([$lid]);
    jsonOut(['success' => true, 'message' => "EMI #$nextPaid paid successfully!", 'receiptNo' => 'RCPT-' . substr((string)time(), -6), 'data' => $st->fetch()]);
}

// -------------------------------------------------------------------------
// 1. PUBLIC LANDING DATA (/api/public/landing-data)
// -------------------------------------------------------------------------
if ($route === 'public/landing-data' && $method === 'GET') {
    $categories = $pdo->query("SELECT * FROM `categories`")->fetchAll();
    $products = array_map(fn($r) => decodeJsonFields($r, ['eligibility', 'documentsRequired', 'features']), $pdo->query("SELECT * FROM `products`")->fetchAll());
    $partners = array_map(fn($r) => decodeJsonFields($r, ['features']), $pdo->query("SELECT * FROM `partners`")->fetchAll());
    $testimonials = $pdo->query("SELECT * FROM `testimonials`")->fetchAll();
    $totalLeads = (int)$pdo->query("SELECT COUNT(*) FROM `leads`")->fetchColumn();
    $disbursed = (int)$pdo->query("SELECT COUNT(*) FROM `leads` WHERE `status` IN ('COMPLETED_CLOSED','CONVERTED_DISBURSED')")->fetchColumn();

    jsonOut([
        'success' => true,
        'data' => [
            'categories' => $categories,
            'products' => $products,
            'partners' => $partners,
            'testimonials' => $testimonials,
            'stats' => [
                'totalCustomersHelped' => 12500 + $totalLeads,
                'loansDisbursedCount' => 4800 + $disbursed,
                'partnerCount' => count($partners),
                'customerRating' => '4.9 / 5.0'
            ]
        ]
    ]);
}

// -------------------------------------------------------------------------
// 2. CATEGORIES CRUD (/api/categories)
// -------------------------------------------------------------------------
if ($parts[0] === 'categories') {
    $id = $parts[1] ?? null;
    if ($method === 'GET') {
        jsonOut(['success' => true, 'data' => $pdo->query("SELECT * FROM `categories`")->fetchAll()]);
    }
    if ($method === 'POST') {
        $b = getBody();
        if (empty($b['name'])) jsonOut(['success' => false, 'message' => 'Category name is required.'], 400);
        $newId = 'cat-' . preg_replace('/[^a-z0-9]/', '-', strtolower($b['name'])) . '-' . time();
        $pdo->prepare("INSERT INTO `categories` (`id`,`name`,`icon`,`description`) VALUES (?,?,?,?)")
            ->execute([$newId, $b['name'], $b['icon'] ?? '📄', $b['description'] ?? '']);
        jsonOut(['success' => true, 'message' => 'Category created.', 'data' => ['id' => $newId, 'name' => $b['name']]], 201);
    }
    if ($method === 'PUT' && $id) {
        $b = getBody();
        $pdo->prepare("UPDATE `categories` SET `name`=?, `icon`=?, `description`=? WHERE `id`=?")
            ->execute([$b['name'] ?? '', $b['icon'] ?? '📄', $b['description'] ?? '', $id]);
        jsonOut(['success' => true, 'message' => 'Category updated.']);
    }
    if ($method === 'DELETE' && $id) {
        $pdo->prepare("DELETE FROM `categories` WHERE `id`=?")->execute([$id]);
        jsonOut(['success' => true, 'message' => 'Category deleted.']);
    }
}

// -------------------------------------------------------------------------
// 3B. SUB-LOANS CRUD (/api/sub-loans)
// -------------------------------------------------------------------------
if ($parts[0] === 'sub-loans') {
    $id = $parts[1] ?? null;
    if ($method === 'GET') {
        $rows = $pdo->query("SELECT * FROM `sub_loans` ORDER BY `id` ASC")->fetchAll();
        jsonOut(['success' => true, 'count' => count($rows), 'data' => $rows]);
    }
    if ($method === 'POST') {
        $b = getBody();
        $newId = 'SUB-' . substr((string)time(), -6);
        $pdo->prepare("INSERT INTO `sub_loans` (`id`,`productId`,`categoryId`,`parentLoanName`,`title`,`icon`,`tag`,`description`,`rate`,`sanctionLimit`,`tenure`,`defaultAmount`) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)")
            ->execute([$newId, $b['productId'] ?? 'prod-personal-express', $b['categoryId'] ?? 'cat-personal', $b['parentLoanName'] ?? 'Personal Loan', $b['title'], $b['icon'] ?? '💳', $b['tag'] ?? 'SPECIALIZED VARIANT', $b['description'] ?? '', $b['rate'] ?? 'From 9.50% p.a.', $b['sanctionLimit'] ?? 'Up to ₹ 50 Lakhs', $b['tenure'] ?? '12 - 60 Months', (float)($b['defaultAmount'] ?? 500000)]);
        jsonOut(['success' => true, 'message' => 'Sub-loan created.', 'data' => ['id' => $newId]], 201);
    }
    if ($method === 'PUT' && $id) {
        $b = getBody();
        $pdo->prepare("UPDATE `sub_loans` SET `title`=?, `parentLoanName`=?, `tag`=?, `description`=?, `rate`=?, `sanctionLimit`=?, `tenure`=? WHERE `id`=?")
            ->execute([$b['title'], $b['parentLoanName'], $b['tag'] ?? 'SPECIALIZED VARIANT', $b['description'] ?? '', $b['rate'] ?? 'From 9.50% p.a.', $b['sanctionLimit'] ?? 'Up to ₹ 50 Lakhs', $b['tenure'] ?? '12 - 60 Months', $id]);
        jsonOut(['success' => true, 'message' => 'Sub-loan updated.']);
    }
    if ($method === 'DELETE' && $id) {
        $pdo->prepare("DELETE FROM `sub_loans` WHERE `id`=?")->execute([$id]);
        jsonOut(['success' => true, 'message' => 'Sub-loan deleted.']);
    }
}

// -------------------------------------------------------------------------
// 3. PRODUCTS CRUD (/api/products)
// -------------------------------------------------------------------------
if ($parts[0] === 'products') {
    $id = $parts[1] ?? null;
    if ($method === 'GET') {
        $rows = $pdo->query("SELECT * FROM `products`")->fetchAll();
        $rows = array_map(fn($r) => decodeJsonFields($r, ['eligibility', 'documentsRequired', 'features']), $rows);
        jsonOut(['success' => true, 'count' => count($rows), 'data' => $rows]);
    }
    if ($method === 'POST') {
        $b = getBody();
        $newId = 'prod-custom-' . time();
        $docs = isset($b['documentsRequired'])
            ? (is_array($b['documentsRequired']) ? $b['documentsRequired'] : array_values(array_filter(array_map('trim', explode(',', (string)$b['documentsRequired'])))))
            : ['Aadhaar & PAN Card', 'Income Proof', 'Bank Statement (6 months)'];
        $feats = isset($b['features'])
            ? (is_array($b['features']) ? $b['features'] : array_values(array_filter(array_map('trim', explode(',', (string)$b['features'])))))
            : ['Quick Verification', 'Instant Approval'];
        $pdo->prepare("INSERT INTO `products` (`id`,`categoryId`,`name`,`tagline`,`interestRate`,`minAmount`,`maxAmount`,`minTenure`,`maxTenure`,`processingFee`,`eligibility`,`documentsRequired`,`features`) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)")
            ->execute([
                $newId, $b['categoryId'] ?? 'cat-personal', $b['name'], $b['tagline'] ?? 'Tailored financing solution',
                (float)$b['interestRate'], (float)$b['minAmount'], (float)$b['maxAmount'],
                (int)($b['minTenure'] ?? 12), (int)($b['maxTenure'] ?? 60), $b['processingFee'] ?? '1.5% + GST',
                json_encode(['minAge' => 21, 'maxAge' => 60, 'minIncome' => 25000]),
                json_encode($docs),
                json_encode($feats)
            ]);
        jsonOut(['success' => true, 'message' => 'Product created.', 'data' => ['id' => $newId]], 201);
    }
    if ($method === 'PUT' && $id) {
        $b = getBody();
        $docs = isset($b['documentsRequired'])
            ? json_encode(is_array($b['documentsRequired']) ? $b['documentsRequired'] : array_values(array_filter(array_map('trim', explode(',', (string)$b['documentsRequired'])))))
            : null;
        $feats = isset($b['features'])
            ? json_encode(is_array($b['features']) ? $b['features'] : array_values(array_filter(array_map('trim', explode(',', (string)$b['features'])))))
            : null;
        $pdo->prepare("UPDATE `products` SET `name`=?, `categoryId`=?, `tagline`=?, `interestRate`=?, `minAmount`=?, `maxAmount`=?, `minTenure`=?, `maxTenure`=?, `processingFee`=COALESCE(?, `processingFee`), `documentsRequired`=COALESCE(?, `documentsRequired`), `features`=COALESCE(?, `features`) WHERE `id`=?")
            ->execute([
                $b['name'], $b['categoryId'], $b['tagline'] ?? '',
                (float)$b['interestRate'], (float)$b['minAmount'], (float)$b['maxAmount'],
                (int)$b['minTenure'], (int)$b['maxTenure'], $b['processingFee'] ?? null, $docs, $feats, $id
            ]);
        jsonOut(['success' => true, 'message' => 'Product updated.']);
    }
    if ($method === 'DELETE' && $id) {
        $pdo->prepare("DELETE FROM `products` WHERE `id`=?")->execute([$id]);
        jsonOut(['success' => true, 'message' => 'Product deleted.']);
    }
}

// -------------------------------------------------------------------------
// 3B. LOANS TABLE CRUD (/api/loans)
// -------------------------------------------------------------------------
if ($parts[0] === 'loans') {
    $id = $parts[1] ?? null;
    if ($method === 'GET') {
        jsonOut(['success' => true, 'data' => $pdo->query("SELECT * FROM `loans` ORDER BY `createdAt` DESC")->fetchAll()]);
    }
    if ($method === 'POST') {
        $b = getBody();
        $newId = 'LN-' . date('Y') . '-' . rand(100, 999);
        $pdo->prepare("INSERT INTO `loans` (`id`,`leadId`,`customerId`,`loanType`,`amount`,`interestRate`,`tenureMonths`,`status`,`disbursalDate`) VALUES (?,?,?,?,?,?,?,?,?)")
            ->execute([$newId, $b['leadId'] ?? null, $b['customerId'] ?? null, $b['loanType'], (float)$b['amount'], (float)($b['interestRate'] ?? 10.5), (int)($b['tenureMonths'] ?? 36), $b['status'] ?? 'ACTIVE', $b['disbursalDate'] ?? date('Y-m-d')]);
        jsonOut(['success' => true, 'message' => 'Loan record created.', 'data' => ['id' => $newId]], 201);
    }
    if ($method === 'PUT' && $id) {
        $b = getBody();
        $pdo->prepare("UPDATE `loans` SET `loanType`=?, `amount`=?, `interestRate`=?, `tenureMonths`=?, `status`=?, `disbursalDate`=? WHERE `id`=?")
            ->execute([$b['loanType'], (float)$b['amount'], (float)$b['interestRate'], (int)$b['tenureMonths'], $b['status'] ?? 'ACTIVE', $b['disbursalDate'] ?? date('Y-m-d'), $id]);
        jsonOut(['success' => true, 'message' => 'Loan record updated.']);
    }
    if ($method === 'DELETE' && $id) {
        $pdo->prepare("DELETE FROM `loans` WHERE `id`=?")->execute([$id]);
        jsonOut(['success' => true, 'message' => 'Loan record deleted.']);
    }
}

// -------------------------------------------------------------------------
// 4. PARTNERS CRUD (/api/partners)
// -------------------------------------------------------------------------
if ($parts[0] === 'partners') {
    $id = $parts[1] ?? null;
    if ($method === 'GET') {
        $rows = array_map(fn($r) => decodeJsonFields($r, ['features']), $pdo->query("SELECT * FROM `partners`")->fetchAll());
        jsonOut(['success' => true, 'data' => $rows]);
    }
    if ($method === 'POST') {
        $b = getBody();
        $newId = 'partner-' . strtolower($b['code'] ?? 'bank') . '-' . time();
        $pdo->prepare("INSERT INTO `partners` (`id`,`name`,`code`,`type`,`logoText`,`maxLtv`,`approvalRate`) VALUES (?,?,?,?,?,?,?)")
            ->execute([$newId, $b['name'], $b['code'], $b['type'] ?? 'Private Bank', $b['logoText'] ?? strtoupper($b['code']), $b['maxLtv'] ?? '85%', $b['approvalRate'] ?? '95%']);
        jsonOut(['success' => true, 'message' => 'Partner added.', 'data' => ['id' => $newId]], 201);
    }
    if ($method === 'PUT' && $id) {
        $b = getBody();
        $pdo->prepare("UPDATE `partners` SET `name`=?, `code`=?, `type`=?, `logoText`=?, `maxLtv`=?, `approvalRate`=? WHERE `id`=?")
            ->execute([$b['name'], $b['code'], $b['type'], $b['logoText'] ?? strtoupper($b['code']), $b['maxLtv'], $b['approvalRate'], $id]);
        jsonOut(['success' => true, 'message' => 'Partner updated.']);
    }
    if ($method === 'DELETE' && $id) {
        $pdo->prepare("DELETE FROM `partners` WHERE `id`=?")->execute([$id]);
        jsonOut(['success' => true, 'message' => 'Partner deleted.']);
    }
}

// -------------------------------------------------------------------------
// 5. LEADS & WORKFLOW (/api/leads)
// -------------------------------------------------------------------------
if ($route === 'assignment-options' && $method === 'GET') {
    $employees = $pdo->query("SELECT id, fullName, role FROM admin_users WHERE isActive = 1 AND role <> 'SUPER_ADMIN' ORDER BY fullName")->fetchAll();
    jsonOut(['success' => true, 'data' => $employees]);
}

if ($parts[0] === 'leads') {
    $sub1 = $parts[1] ?? null;
    $sub2 = $parts[2] ?? null;

    if ($sub1 === 'track' && $sub2 && $method === 'GET') {
        $q = urldecode($sub2);
        $stmt = $pdo->prepare("SELECT * FROM `leads` WHERE `id` = ? OR `phone` LIKE ? ORDER BY `createdAt` DESC");
        $stmt->execute([$q, "%$q%"]);
        $leads = $stmt->fetchAll();
        foreach ($leads as &$l) {
            $f = $pdo->prepare("SELECT * FROM `follow_ups` WHERE `leadId` = ? ORDER BY `createdAt` DESC");
            $f->execute([$l['id']]);
            $l['followUps'] = $f->fetchAll();
        }
        jsonOut(['success' => true, 'count' => count($leads), 'data' => $leads]);
    }

    if (!$sub1 && $method === 'GET') {
        $leads = $pdo->query("SELECT l.*, c.fullName AS profileName, c.phone AS profilePhone,
            c.email AS profileEmail, c.city AS profileCity, c.employmentType AS profileEmployment,
            c.monthlyIncome AS profileIncome
            FROM leads l LEFT JOIN customers c ON c.id = l.customerId ORDER BY l.createdAt DESC")->fetchAll();
        foreach ($leads as $i => $row) {
            $leads[$i]['customerProfile'] = [
                'fullName' => $row['profileName'], 'phone' => $row['profilePhone'],
                'email' => $row['profileEmail'], 'city' => $row['profileCity'],
                'employmentType' => $row['profileEmployment'], 'monthlyIncome' => $row['profileIncome']
            ];
            unset($leads[$i]['profileName'], $leads[$i]['profilePhone'], $leads[$i]['profileEmail'],
                $leads[$i]['profileCity'], $leads[$i]['profileEmployment'], $leads[$i]['profileIncome']);
        }
        foreach ($leads as &$l) {
            $f = $pdo->prepare("SELECT * FROM `follow_ups` WHERE `leadId` = ? ORDER BY `createdAt` DESC");
            $f->execute([$l['id']]);
            $l['followUps'] = $f->fetchAll();
        }
        jsonOut(['success' => true, 'count' => count($leads), 'data' => $leads]);
    }

    if (!$sub1 && $method === 'POST') {
        $b = getBody();
        if (empty($b['customerName']) || empty($b['phone']) || empty($b['requestedAmount'])) {
            jsonOut(['success' => false, 'message' => 'Customer name, phone, and requested amount are required.'], 400);
        }
        $pdo->beginTransaction();
        $year = (new DateTimeImmutable('now', new DateTimeZone('Asia/Kolkata')))->format('Y');
        // Lock the year's counter through the lead insert, including the first request.
        $pdo->prepare("INSERT INTO lead_sequences (lead_year, last_number) VALUES (?, 0)
            ON DUPLICATE KEY UPDATE last_number = last_number")->execute([$year]);
        $counter = $pdo->prepare("SELECT last_number FROM lead_sequences WHERE lead_year = ? FOR UPDATE");
        $counter->execute([$year]);
        $number = (int)$counter->fetchColumn();
        $exists = $pdo->prepare("SELECT 1 FROM leads WHERE id = ?");
        do {
            $leadId = sprintf('LD-%s-%04d', $year, ++$number);
            $exists->execute([$leadId]);
        } while ($exists->fetchColumn());
        $pdo->prepare("UPDATE lead_sequences SET last_number = ? WHERE lead_year = ?")
            ->execute([$number, $year]);

        $cleanPhone = trim($b['phone']);
        $custStmt = $pdo->prepare("SELECT * FROM `customers` WHERE `phone` = ? LIMIT 1");
        $custStmt->execute([$cleanPhone]);
        $cust = $custStmt->fetch();
        $custId = $cust ? $cust['id'] : ('CUST-' . substr((string)time(), -4) . rand(10, 99));
        if (!$cust) {
            $pdo->prepare("INSERT INTO `customers` (`id`,`fullName`,`phone`,`email`,`city`,`employmentType`,`monthlyIncome`,`cibilScore`,`kycStatus`,`totalLoansEnquired`,`totalAmountEnquired`) VALUES (?,?,?,?,?,?,?,?,?,?,?)")
                ->execute([$custId, trim($b['customerName']), $cleanPhone, $b['email'] ?? null, $b['city'] ?? 'Hyderabad', $b['employmentType'] ?? 'Salaried', (float)($b['monthlyIncome'] ?? 35000), 740, 'PENDING', 1, (float)$b['requestedAmount']]);
        } else {
            $pdo->prepare("UPDATE `customers` SET `totalLoansEnquired`=`totalLoansEnquired`+1, `totalAmountEnquired`=`totalAmountEnquired`+? WHERE `id`=?")
                ->execute([(float)$b['requestedAmount'], $custId]);
        }

        $pdo->prepare("INSERT INTO `leads` (`id`,`customerId`,`customerName`,`phone`,`email`,`city`,`employmentType`,`monthlyIncome`,`productName`,`requestedAmount`,`tenureMonths`,`status`,`priority`,`leadSource`,`notes`) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)")
            ->execute([
                $leadId, $custId, trim($b['customerName']), $cleanPhone, $b['email'] ?? null,
                $b['city'] ?? 'Hyderabad', $b['employmentType'] ?? 'Salaried', (float)($b['monthlyIncome'] ?? 35000),
                $b['productName'] ?? 'Personal Loan', (float)$b['requestedAmount'], (int)($b['tenureMonths'] ?? 36),
                $b['status'] ?? 'NEW_ENQUIRY', 'HIGH', $b['leadSource'] ?? 'Website Portal Enquiry', $b['notes'] ?? null
            ]);
        $pdo->commit();
        $lead = $pdo->prepare("SELECT * FROM `leads` WHERE `id`=?");
        $lead->execute([$leadId]);
        jsonOut(['success' => true, 'message' => 'Enquiry submitted successfully.', 'data' => $lead->fetch()], 201);
    }

    if ($sub1 && $sub2 === 'assignment' && $method === 'PATCH') {
        $b = getBody();
        if (!array_key_exists('employeeId', $b)) jsonOut(['success' => false, 'message' => 'Missing employee ID.'], 400);
        $employeeId = $b['employeeId'];
        $name = 'Unassigned';
        if ($employeeId !== null) {
            if (!is_string($employeeId) || $employeeId === '') jsonOut(['success' => false, 'message' => 'Invalid employee ID.'], 400);
            $employee = $pdo->prepare("SELECT fullName FROM admin_users WHERE id = ? AND isActive = 1 AND role <> 'SUPER_ADMIN'");
            $employee->execute([$employeeId]);
            $name = $employee->fetchColumn();
            if (!$name) jsonOut(['success' => false, 'message' => 'Select an active employee.'], 400);
        }
        $update = $pdo->prepare("UPDATE leads SET assignedEmployeeId = ?, assignedTo = ? WHERE id = ?");
        $update->execute([$employeeId, $name, $sub1]);
        if (!$update->rowCount()) {
            $exists = $pdo->prepare("SELECT 1 FROM leads WHERE id = ?");
            $exists->execute([$sub1]);
            if (!$exists->fetchColumn()) jsonOut(['success' => false, 'message' => 'Lead not found.'], 404);
        }
        jsonOut(['success' => true, 'data' => ['assignedEmployeeId' => $employeeId, 'assignedTo' => $name]]);
    }

    if ($sub1 && $sub2 === 'status' && $method === 'PATCH') {
        $b = getBody();
        $pdo->prepare("UPDATE `leads` SET `status`=? WHERE `id`=?")->execute([$b['status'], $sub1]);
        jsonOut(['success' => true, 'message' => 'Lead status updated.']);
    }

    if ($sub1 && $sub2 === 'follow-up' && $method === 'POST') {
        $b = getBody();
        $fId = 'f-' . time() . rand(10, 99);
        $pdo->prepare("INSERT INTO `follow_ups` (`id`,`leadId`,`date`,`notes`,`nextDate`) VALUES (?,?,?,?,?)")
            ->execute([$fId, $sub1, date('Y-m-d'), $b['notes'] ?? '', $b['nextDate'] ?? null]);
        if (!empty($b['updateStatus'])) {
            $pdo->prepare("UPDATE `leads` SET `status`=? WHERE `id`=?")->execute([$b['updateStatus'], $sub1]);
        }
        jsonOut(['success' => true, 'message' => 'Follow-up logged.'], 201);
    }

    if ($sub1 && $sub2 === 'assign-bank' && $method === 'PATCH') {
        $b = getBody();
        $pdo->prepare("UPDATE `leads` SET `partnerBankId`=?, `assignedBank`=?, `bankApplicationNo`=?, `bankProcessStage`=?, `sanctionedAmount`=?, `sanctionedRate`=?, `bankRemarks`=?, `status`=? WHERE `id`=?")
            ->execute([
                $b['partnerBankId'] ?? null, $b['assignedBank'] ?? 'Not Assigned Yet', $b['bankApplicationNo'] ?? null,
                $b['bankProcessStage'] ?? 'SUBMITTED_TO_BANK', $b['sanctionedAmount'] !== '' ? (float)$b['sanctionedAmount'] : null,
                $b['sanctionedRate'] !== '' ? (float)$b['sanctionedRate'] : null, $b['bankRemarks'] ?? null,
                $b['updateStatus'] ?? 'PROCESSING', $sub1
            ]);
        jsonOut(['success' => true, 'message' => 'Bank routing updated.']);
    }

    if ($sub1 && $sub2 === 'employee-review' && $method === 'PUT') {
        $b = getBody();
        $vStatus = $b['verificationStatus'] ?? 'PENDING_VERIFICATION';
        $leadStatus = $b['status'] ?? ($vStatus === 'SENT_TO_ADMIN' ? 'PROCESSING' : null);
        if ($leadStatus) {
            $pdo->prepare("UPDATE `leads` SET `assignedTo`=COALESCE(?, `assignedTo`), `verificationStatus`=?, `employeeRecommendation`=?, `employeeRemarks`=?, `eligibilityStatus`=?, `verifiedBy`=?, `verifiedAt`=?, `status`=? WHERE `id`=?")
                ->execute([$b['assignedTo'] ?? null, $vStatus, $b['employeeRecommendation'] ?? 'NONE', $b['employeeRemarks'] ?? null, $b['eligibilityStatus'] ?? 'PENDING', $b['verifiedBy'] ?? null, date('Y-m-d'), $leadStatus, $sub1]);
        } else {
            $pdo->prepare("UPDATE `leads` SET `assignedTo`=COALESCE(?, `assignedTo`), `verificationStatus`=?, `employeeRecommendation`=?, `employeeRemarks`=?, `eligibilityStatus`=?, `verifiedBy`=?, `verifiedAt`=? WHERE `id`=?")
                ->execute([$b['assignedTo'] ?? null, $vStatus, $b['employeeRecommendation'] ?? 'NONE', $b['employeeRemarks'] ?? null, $b['eligibilityStatus'] ?? 'PENDING', $b['verifiedBy'] ?? null, date('Y-m-d'), $sub1]);
        }
        jsonOut(['success' => true, 'message' => $vStatus === 'SENT_TO_ADMIN' ? 'Sent to Admin for Final Approval.' : 'Employee review saved.']);
    }

    if ($sub1 && $sub2 === 'admin-final-decision' && $method === 'PUT') {
        $b = getBody();
        $decision = $b['decision'] ?? 'REJECT';
        $st = $pdo->prepare("SELECT * FROM `leads` WHERE `id`=? LIMIT 1");
        $st->execute([$sub1]);
        $lead = $st->fetch();
        if (!$lead) jsonOut(['success' => false, 'message' => 'Lead not found.'], 404);
        if ($decision === 'APPROVE') {
            $amt = (float)($lead['sanctionedAmount'] ?: $lead['requestedAmount']);
            $rate = (float)($b['interestRate'] ?? ($lead['sanctionedRate'] ?: 10.5));
            $tenure = (int)($lead['tenureMonths'] ?: 36);
            $pdo->prepare("UPDATE `leads` SET `verificationStatus`='ADMIN_APPROVED', `status`='COMPLETED_CLOSED', `sanctionedAmount`=?, `sanctionedRate`=?, `bankRemarks`=?, `disbursedDate`=? WHERE `id`=?")
                ->execute([$amt, $rate, $b['adminRemarks'] ?? $lead['bankRemarks'], date('Y-m-d'), $sub1]);
            $chk = $pdo->prepare("SELECT `id` FROM `loans` WHERE `leadId`=? LIMIT 1");
            $chk->execute([$sub1]);
            if (!$chk->fetch()) {
                $lnId = 'LN-' . substr((string)time(), -6);
                $pdo->prepare("INSERT INTO `loans` (`id`,`leadId`,`customerId`,`loanType`,`amount`,`interestRate`,`tenureMonths`,`status`,`disbursalDate`,`emisPaid`) VALUES (?,?,?,?,?,?,?,?,?,0)")
                    ->execute([$lnId, $sub1, $lead['customerId'] ?? null, $lead['productName'], $amt, $rate, $tenure, 'ACTIVE', date('Y-m-d')]);
            }
            jsonOut(['success' => true, 'message' => 'Application Final Approved & Loan Account Created.']);
        } else {
            $pdo->prepare("UPDATE `leads` SET `verificationStatus`='ADMIN_REJECTED', `status`='REJECTED', `bankRemarks`=? WHERE `id`=?")
                ->execute([$b['adminRemarks'] ?? $lead['bankRemarks'], $sub1]);
            jsonOut(['success' => true, 'message' => 'Application Rejected by Admin.']);
        }
    }

    if ($sub1 && !$sub2 && $method === 'PUT') {
        $b = getBody();
        if (!isset($b['customerName'], $b['phone'], $b['productName'], $b['requestedAmount'])) {
            jsonOut(['success' => false, 'message' => 'Incomplete lead details. Refresh before assigning.'], 400);
        }
        $pdo->prepare("UPDATE `leads` SET `customerName`=?, `phone`=?, `email`=?, `city`=?, `productName`=?, `requestedAmount`=?, `employmentType`=?, `monthlyIncome`=?, `tenureMonths`=?, `status`=?, `notes`=? WHERE `id`=?")
            ->execute([
                $b['customerName'], $b['phone'], $b['email'] ?? null, $b['city'] ?? '',
                $b['productName'], (float)$b['requestedAmount'], $b['employmentType'] ?? 'Salaried',
                (float)($b['monthlyIncome'] ?? 0), (int)($b['tenureMonths'] ?? 36),
                $b['status'] ?? 'NEW_ENQUIRY', $b['notes'] ?? null, $sub1
            ]);
        jsonOut(['success' => true, 'message' => 'Lead updated successfully.']);
    }

    if ($sub1 && !$sub2 && $method === 'DELETE') {
        $pdo->prepare("DELETE FROM `follow_ups` WHERE `leadId`=?")->execute([$sub1]);
        $pdo->prepare("DELETE FROM `leads` WHERE `id`=?")->execute([$sub1]);
        jsonOut(['success' => true, 'message' => 'Lead deleted successfully.']);
    }
}

// -------------------------------------------------------------------------
// 6. REPORTS SUMMARY (/api/reports/summary)
// -------------------------------------------------------------------------
if ($route === 'reports/summary' && $method === 'GET') {
    $leads = $pdo->query("SELECT * FROM `leads`")->fetchAll();
    $counts = ['NEW_ENQUIRY' => 0, 'CONTACTED' => 0, 'FOLLOW_UP' => 0, 'PROCESSING' => 0, 'COMPLETED_CLOSED' => 0];
    $reqVol = 0; $disbVol = 0;
    foreach ($leads as $l) {
        $reqVol += (float)$l['requestedAmount'];
        $s = $l['status'];
        if (in_array($s, ['NEW_ENQUIRY', 'NEW'])) $counts['NEW_ENQUIRY']++;
        elseif ($s === 'CONTACTED') $counts['CONTACTED']++;
        elseif ($s === 'FOLLOW_UP') $counts['FOLLOW_UP']++;
        elseif (in_array($s, ['PROCESSING', 'DOCUMENT_COLLECTION', 'DOCUMENT_PROCESSING'])) $counts['PROCESSING']++;
        elseif (in_array($s, ['COMPLETED_CLOSED', 'CONVERTED_DISBURSED'])) {
            $counts['COMPLETED_CLOSED']++;
            $disbVol += (float)$l['requestedAmount'];
        }
    }
    $total = count($leads);
    $conv = $total > 0 ? round(($counts['COMPLETED_CLOSED'] / $total) * 100, 1) . '%' : '0%';
    jsonOut([
        'success' => true,
        'data' => [
            'metrics' => [
                'totalLeads' => $total,
                'stageCounts' => $counts,
                'conversionRate' => $conv,
                'totalRequestedVolume' => $reqVol,
                'totalDisbursedVolume' => $disbVol
            ]
        ]
    ]);
}

// -------------------------------------------------------------------------
// 7. CUSTOMERS CRUD (/api/customers)
// -------------------------------------------------------------------------
if ($parts[0] === 'customers') {
    $id = $parts[1] ?? null;
    if (!$id && $method === 'GET') {
        jsonOut(['success' => true, 'data' => $pdo->query("SELECT * FROM `customers` ORDER BY `createdAt` DESC")->fetchAll()]);
    }
    if ($method === 'POST') {
        $b = getBody();
        $newId = 'CUST-' . substr((string)time(), -6);
        $pdo->prepare("INSERT INTO `customers` (`id`,`fullName`,`phone`,`email`,`city`,`employmentType`,`monthlyIncome`,`cibilScore`,`kycStatus`) VALUES (?,?,?,?,?,?,?,?,?)")
            ->execute([$newId, $b['fullName'], trim($b['phone']), $b['email'] ?? null, $b['city'] ?? 'Hyderabad', $b['employmentType'] ?? 'Salaried', (float)($b['monthlyIncome'] ?? 35000), (int)($b['cibilScore'] ?? 720), $b['kycStatus'] ?? 'PENDING']);
        jsonOut(['success' => true, 'message' => 'Customer created.', 'data' => ['id' => $newId]], 201);
    }
    if ($id && $method === 'PUT') {
        $b = getBody();
        $pdo->prepare("UPDATE `customers` SET `fullName`=?, `phone`=?, `email`=?, `city`=?, `employmentType`=?, `monthlyIncome`=?, `cibilScore`=?, `kycStatus`=? WHERE `id`=?")
            ->execute([$b['fullName'], $b['phone'], $b['email'] ?? null, $b['city'], $b['employmentType'] ?? 'Salaried', (float)$b['monthlyIncome'], (int)$b['cibilScore'], $b['kycStatus'], $id]);
        jsonOut(['success' => true, 'message' => 'Customer updated.']);
    }
    if ($id && $method === 'DELETE') {
        $pdo->prepare("DELETE FROM `customers` WHERE `id`=?")->execute([$id]);
        jsonOut(['success' => true, 'message' => 'Customer deleted.']);
    }
}

// -------------------------------------------------------------------------
// 8. CUSTOMER DOCUMENTS & ADMIN VISIBILITY (/api/documents)
// -------------------------------------------------------------------------
if ($parts[0] === 'documents') {
    $id = $parts[1] ?? null;
    $sub = $parts[2] ?? null;

    if (!$id && $method === 'GET') {
        $role = $_GET['role'] ?? 'SUPER_ADMIN';
        $userId = $_GET['userId'] ?? '';
        $isSuper = ($role === 'SUPER_ADMIN' || $role === '');
        $empAllowed = false;
        if (!$isSuper && $userId !== '') {
            $st = $pdo->prepare("SELECT `permissions` FROM `admin_users` WHERE `id`=? LIMIT 1");
            $st->execute([$userId]);
            $u = $st->fetch();
            $perms = is_string($u['permissions'] ?? null) ? json_decode($u['permissions'], true) : [];
            if (is_array($perms) && (in_array('ALL', $perms) || in_array('VIEW_DOCUMENTS', $perms))) {
                $empAllowed = true;
            }
        }
        $docs = $pdo->query("SELECT * FROM `customer_documents` ORDER BY `createdAt` DESC")->fetchAll();
        foreach ($docs as &$d) {
            $d['employeeVisible'] = (bool)$d['employeeVisible'];
            if (!$isSuper && !($empAllowed && $d['employeeVisible'])) {
                $d['fileData'] = null;
                $d['isLockedForEmployee'] = true;
            } else {
                $d['isLockedForEmployee'] = !$d['employeeVisible'];
            }
        }
        jsonOut(['success' => true, 'count' => count($docs), 'data' => $docs]);
    }

    if (!$id && $method === 'POST') {
        $b = getBody();
        $docId = 'DOC-' . substr((string)time(), -6) . '-' . rand(10, 99);
        $pdo->prepare("INSERT INTO `customer_documents` (`id`,`leadId`,`customerId`,`customerName`,`phone`,`documentType`,`fileName`,`fileType`,`fileSize`,`fileData`,`employeeVisible`) VALUES (?,?,?,?,?,?,?,?,?,?,0)")
            ->execute([$docId, $b['leadId'] ?? null, $b['customerId'] ?? null, $b['customerName'], $b['phone'], $b['documentType'], $b['fileName'], $b['fileType'] ?? 'application/octet-stream', (int)($b['fileSize'] ?? 0), $b['fileData']]);
        jsonOut(['success' => true, 'message' => 'Document uploaded securely.', 'data' => ['id' => $docId]], 201);
    }

    if ($id && $sub === 'visibility' && $method === 'PATCH') {
        $b = getBody();
        $vis = !empty($b['employeeVisible']) ? 1 : 0;
        $pdo->prepare("UPDATE `customer_documents` SET `employeeVisible`=?, `reviewedByAdmin`=? WHERE `id`=?")
            ->execute([$vis, $b['reviewedByAdmin'] ?? 'Super Admin', $id]);
        jsonOut(['success' => true, 'message' => 'Document visibility updated.']);
    }

    if ($id && $sub === 'verify' && $method === 'PUT') {
        $b = getBody();
        $pdo->prepare("UPDATE `customer_documents` SET `verificationStatus`=?, `verificationRemarks`=?, `verifiedBy`=? WHERE `id`=?")
            ->execute([$b['verificationStatus'] ?? 'VERIFIED', $b['verificationRemarks'] ?? null, $b['verifiedBy'] ?? 'Loan Officer', $id]);
        jsonOut(['success' => true, 'message' => 'Document verification status updated.']);
    }

    if ($id && !$sub && $method === 'DELETE') {
        $pdo->prepare("DELETE FROM `customer_documents` WHERE `id`=?")->execute([$id]);
        jsonOut(['success' => true, 'message' => 'Document deleted.']);
    }
}

// -------------------------------------------------------------------------
// 9. ADMIN USERS / STAFF CRUD (/api/admin/users)
// -------------------------------------------------------------------------
if ($parts[0] === 'admin' && ($parts[1] ?? '') === 'users') {
    $id = $parts[2] ?? null;
    $sub = $parts[3] ?? null;

    if (!$id && $method === 'GET') {
        $users = $pdo->query("SELECT `id`,`username`,`fullName`,`email`,`phone`,`role`,`permissions`,`isActive`,`createdAt` FROM `admin_users` ORDER BY `createdAt` ASC")->fetchAll();
        foreach ($users as &$u) {
            $u['isActive'] = (bool)$u['isActive'];
            $p = is_string($u['permissions'] ?? null) ? json_decode($u['permissions'], true) : null;
            $u['permissions'] = is_array($p) ? $p : ($u['role'] === 'SUPER_ADMIN' ? ['ALL'] : ['LEADS_VIEW', 'LEADS_UPDATE']);
        }
        jsonOut(['success' => true, 'data' => $users]);
    }

    if (!$id && $method === 'POST') {
        $b = getBody();
        $newId = 'ADM-' . substr((string)time(), -4);
        $cols = $pdo->query("SHOW COLUMNS FROM `admin_users`")->fetchAll(PDO::FETCH_COLUMN);
        $passCol = in_array('passwordHash', $cols) ? 'passwordHash' : 'password';
        $pdo->prepare("INSERT INTO `admin_users` (`id`,`username`,`$passCol`,`fullName`,`email`,`phone`,`role`,`permissions`,`isActive`) VALUES (?,?,?,?,?,?,?,?,1)")
            ->execute([$newId, strtolower(trim($b['username'])), $b['password'], trim($b['fullName']), strtolower(trim($b['email'])), $b['phone'] ?? null, $b['role'] ?? 'LOAN_OFFICER', json_encode($b['permissions'] ?? ['LEADS_VIEW', 'LEADS_UPDATE'])]);
        jsonOut(['success' => true, 'message' => 'Staff registered.', 'data' => ['id' => $newId]], 201);
    }

    if ($id && $sub === 'status' && $method === 'PATCH') {
        $b = getBody();
        if (isset($b['isActive'])) {
            $pdo->prepare("UPDATE `admin_users` SET `isActive`=? WHERE `id`=?")->execute([$b['isActive'] ? 1 : 0, $id]);
        }
        if (isset($b['permissions'])) {
            $pdo->prepare("UPDATE `admin_users` SET `permissions`=? WHERE `id`=?")->execute([json_encode($b['permissions']), $id]);
        }
        if (isset($b['role'])) {
            $pdo->prepare("UPDATE `admin_users` SET `role`=? WHERE `id`=?")->execute([$b['role'], $id]);
        }
        jsonOut(['success' => true, 'message' => 'Staff status updated.']);
    }

    if ($id && !$sub && $method === 'PUT') {
        $b = getBody();
        $pdo->prepare("UPDATE `admin_users` SET `fullName`=?, `email`=?, `phone`=?, `role`=? WHERE `id`=?")
            ->execute([$b['fullName'], strtolower(trim($b['email'])), $b['phone'] ?? null, $b['role'], $id]);
        if (!empty($b['password'])) {
            $cols = $pdo->query("SHOW COLUMNS FROM `admin_users`")->fetchAll(PDO::FETCH_COLUMN);
            $passCol = in_array('passwordHash', $cols) ? 'passwordHash' : 'password';
            $pdo->prepare("UPDATE `admin_users` SET `$passCol`=? WHERE `id`=?")->execute([trim($b['password']), $id]);
        }
        jsonOut(['success' => true, 'message' => 'Staff updated.']);
    }

    if ($id && !$sub && $method === 'DELETE') {
        if ($id === 'ADM-001') jsonOut(['success' => false, 'message' => 'Primary Super Admin cannot be deleted.'], 400);
        $pdo->prepare("DELETE FROM `admin_users` WHERE `id`=?")->execute([$id]);
        jsonOut(['success' => true, 'message' => 'Staff deleted.']);
    }
}

// -------------------------------------------------------------------------
// 10. WEBSITE CONTENT (/api/content) & HEALTH (/api/health)
// -------------------------------------------------------------------------
if ($parts[0] === 'content') {
    $key = $parts[1] ?? null;
    if ($method === 'GET' && !$key) {
        $rows = $pdo->query("SELECT * FROM `website_contents`")->fetchAll();
        $map = [];
        foreach ($rows as $r) {
            $c = json_decode($r['content'], true);
            $r['content'] = $c !== null ? $c : $r['content'];
            $map[$r['key']] = $r;
        }
        jsonOut(['success' => true, 'data' => $map]);
    }
    if ($method === 'PUT' && $key) {
        $b = getBody();
        $val = is_string($b['content']) ? $b['content'] : json_encode($b['content']);
        $pdo->prepare("UPDATE `website_contents` SET `content`=? WHERE `key`=?")->execute([$val, $key]);
        jsonOut(['success' => true, 'message' => 'Website content updated.']);
    }
}

if ($route === 'health') {
    jsonOut(['success' => true, 'status' => 'ONLINE', 'engine' => 'PHP-MySQL-Hostinger', 'timestamp' => date('c')]);
}

jsonOut(['success' => false, 'message' => "Route /api/$route not found"], 404);
