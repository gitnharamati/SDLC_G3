CREATE TABLE order_contests (
 id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 order_id INTEGER NOT NULL REFERENCES orders(id),
 status_when_raised TEXT NOT NULL,
 requested_status TEXT NOT NULL,
 reason TEXT NOT NULL,
 raised_by TEXT NOT NULL,
 raised_at TEXT NOT NULL,
 state TEXT NOT NULL DEFAULT 'Open' CHECK(state IN ('Open','Approved','Rejected','Withdrawn')),
 reviewed_by TEXT,
 reviewed_at TEXT,
 review_note TEXT NOT NULL DEFAULT ''
);
CREATE UNIQUE INDEX one_open_contest ON order_contests(order_id) WHERE state='Open';
CREATE TABLE notifications (
 id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 order_id INTEGER NOT NULL UNIQUE REFERENCES orders(id),
 channel TEXT NOT NULL CHECK(channel IN ('email','sms')),
 intended_contact TEXT NOT NULL,
 state TEXT NOT NULL DEFAULT 'pending',
 attempts INTEGER NOT NULL DEFAULT 0,
 next_attempt_at TEXT,
 provider_id TEXT NOT NULL DEFAULT '',
 created_at TEXT NOT NULL
);
CREATE TABLE notification_attempts (
 id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 notification_id INTEGER NOT NULL REFERENCES notifications(id),
 attempt_no INTEGER NOT NULL,
 result TEXT NOT NULL,
 provider_id TEXT NOT NULL DEFAULT '',
 created_at TEXT NOT NULL,
 UNIQUE(notification_id,attempt_no)
);
CREATE TABLE catalogue_audit (
 id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 level TEXT NOT NULL,
 record_id INTEGER NOT NULL,
 name TEXT NOT NULL,
 actor TEXT NOT NULL,
 created_at TEXT NOT NULL
);
