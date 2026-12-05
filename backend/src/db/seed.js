import 'dotenv/config';
import pool from './pool.js';

const SEED_REFERRALS = [
  {
    name: 'Demo/Mock recipient',
    category: 'demo_mock',
    description:
      'Demo/Mock recipient for testing the export review and handoff workflow. No external message is ever sent.',
    contact_method: 'demo',
    contact_value: 'demo-recipient@example.invalid',
    languages: ['Amharic', 'English'],
    is_demo: true,
    is_placeholder: false,
    verified_at: null,
  },
  {
    name: '[Placeholder] Ethiopian Women Legal Aid Directory Entry',
    category: 'legal',
    description:
      'Unverified placeholder entry for legal support resources in Ethiopia. Replace with a verified organization before deployment.',
    contact_method: 'placeholder',
    contact_value: 'UNVERIFIED PLACEHOLDER — verify local legal aid contact before use',
    languages: ['Amharic', 'Afaan Oromo', 'English'],
    is_demo: false,
    is_placeholder: true,
    verified_at: null,
  },
  {
    name: '[Placeholder] Psychosocial & Trauma Support Entry',
    category: 'psychosocial',
    description:
      'Unverified placeholder entry for survivor psychosocial counseling. Replace with a verified organization before deployment.',
    contact_method: 'placeholder',
    contact_value: 'UNVERIFIED PLACEHOLDER — verify local counseling contact before use',
    languages: ['Amharic', 'Tigrinya', 'English'],
    is_demo: false,
    is_placeholder: true,
    verified_at: null,
  },
  {
    name: '[Placeholder] Digital Safety & Platform Escalation Desk',
    category: 'digital_safety',
    description:
      'Unverified placeholder entry for digital security and online abuse response. Replace with a verified partner before deployment.',
    contact_method: 'placeholder',
    contact_value: 'UNVERIFIED PLACEHOLDER — verify digital safety contact before use',
    languages: ['Amharic', 'English'],
    is_demo: false,
    is_placeholder: true,
    verified_at: null,
  },
];

async function seed() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    for (const entry of SEED_REFERRALS) {
      const existing = await client.query(
        'SELECT id FROM referrals WHERE name = $1',
        [entry.name]
      );
      if (existing.rowCount === 0) {
        await client.query(
          `INSERT INTO referrals (
             name, category, description, contact_method, contact_value,
             languages, is_demo, is_placeholder, verified_at
           )
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
          [
            entry.name,
            entry.category,
            entry.description,
            entry.contact_method,
            entry.contact_value,
            entry.languages,
            entry.is_demo,
            entry.is_placeholder,
            entry.verified_at,
          ]
        );
      }
    }
    await client.query('COMMIT');
    console.log('Seed complete.');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
