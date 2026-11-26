-- Master: dealers
CREATE TABLE dealers (
    dealer_id   integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    dealer_name varchar(100) NOT NULL UNIQUE,
    is_active   boolean NOT NULL DEFAULT true
);

-- Master: customers (unik per NIK)
CREATE TABLE customers (
    customer_id    integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nik            varchar(16) NOT NULL UNIQUE,
    full_name      varchar(100) NOT NULL,
    birth_date     date NOT NULL,
    marital_status varchar(10) NOT NULL,
    spouse_name    varchar(100),
    spouse_nik     varchar(16),
    created_at     timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT chk_customers_nik CHECK (nik ~ '^[0-9]{16}$'),
    CONSTRAINT chk_customers_marital
        CHECK (marital_status IN ('SINGLE', 'MARRIED', 'DIVORCED', 'WIDOWED')),
    CONSTRAINT chk_customers_spouse_nik
        CHECK (spouse_nik IS NULL OR spouse_nik ~ '^[0-9]{16}$'),
    CONSTRAINT chk_customers_spouse CHECK (
        (marital_status = 'MARRIED'
            AND spouse_name IS NOT NULL AND spouse_nik IS NOT NULL
            AND spouse_nik <> nik)
        OR
        (marital_status <> 'MARRIED'
            AND spouse_name IS NULL AND spouse_nik IS NULL)
    )
);

-- Transaksi: applications
CREATE SEQUENCE application_no_seq;

CREATE TABLE applications (
    application_id      integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    application_no      varchar(20) NOT NULL UNIQUE DEFAULT (
        'APP-'
        || to_char(now() AT TIME ZONE 'Asia/Jakarta', 'YYYYMM')
        || '-'
        || lpad(nextval('application_no_seq')::text, 5, '0')
    ),
    customer_id         integer NOT NULL REFERENCES customers (customer_id),
    dealer_id           integer NOT NULL REFERENCES dealers (dealer_id),

    vehicle_brand       varchar(50) NOT NULL,
    vehicle_model       varchar(50) NOT NULL,
    vehicle_type        varchar(50) NOT NULL,
    vehicle_color       varchar(50) NOT NULL,
    vehicle_price       bigint NOT NULL,

    insurance_type      varchar(10) NOT NULL,
    down_payment        bigint NOT NULL,
    tenor_months        smallint NOT NULL,
    interest_rate_pct   numeric(5, 2) NOT NULL,
    monthly_installment bigint NOT NULL,

    status              varchar(10) NOT NULL DEFAULT 'SUBMITTED',
    decision_note       varchar(500),
    decided_at          timestamptz,
    created_at          timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT chk_app_vehicle_price CHECK (vehicle_price > 0),
    CONSTRAINT chk_app_down_payment  CHECK (down_payment >= 0 AND down_payment < vehicle_price),
    CONSTRAINT chk_app_insurance     CHECK (insurance_type IN ('ALL_RISK', 'TLO', 'NONE')),
    CONSTRAINT chk_app_tenor         CHECK (tenor_months IN (12, 24, 36, 48, 60)),
    CONSTRAINT chk_app_rate          CHECK (interest_rate_pct > 0 AND interest_rate_pct <= 30),
    CONSTRAINT chk_app_installment   CHECK (monthly_installment > 0),
    CONSTRAINT chk_app_status        CHECK (status IN ('SUBMITTED', 'APPROVED', 'REJECTED')),
    CONSTRAINT chk_app_decision_time CHECK (
        (status = 'SUBMITTED' AND decided_at IS NULL)
        OR (status <> 'SUBMITTED' AND decided_at IS NOT NULL)
    ),
    CONSTRAINT chk_app_reject_note   CHECK (status <> 'REJECTED' OR decision_note IS NOT NULL)
);

-- Satu konsumen hanya boleh punya satu pengajuan SUBMITTED
CREATE UNIQUE INDEX uq_one_pending_per_customer
    ON applications (customer_id) WHERE status = 'SUBMITTED';

-- PostgreSQL tidak membuat index otomatis untuk FK
CREATE INDEX idx_applications_status_created ON applications (status, created_at DESC);
CREATE INDEX idx_applications_customer       ON applications (customer_id);
CREATE INDEX idx_applications_dealer         ON applications (dealer_id);

-- Row Level Security
-- Tanpa policy: publishable/anon key ditolak total.
-- Secret key (hanya dipakai server) mem-bypass RLS.
-- Jangan menambahkan policy USING (true).
ALTER TABLE dealers      ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers    ENABLE ROW LEVEL SECURITY;
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;

-- Seed
INSERT INTO dealers (dealer_name) VALUES
    ('Dealer Sentosa Motor'),
    ('Dealer Maju Jaya Auto'),
    ('Dealer Cahaya Otomotif'),
    ('Dealer Nusantara Motor'),
    ('Dealer Prima Kendaraan');
