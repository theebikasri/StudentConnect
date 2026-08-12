require('dotenv').config();
const bcrypt = require('bcryptjs');
const { getSupabaseAdmin } = require('../config/database');

const rawData = [
  { name: 'JAI AKASH P', email: '71762305086@cit.edu.in', roll_number: '2303717610421086', hostel_name: null, room_number: null, phone_number: '9659669515', is_verified: true, is_active: true, role: 'secretary' },
  { name: 'KIRTHIKA L', email: '71762308031@cit.edu.in', roll_number: '2303717624322031', hostel_name: null, room_number: null, phone_number: '9159679455', is_verified: true, is_active: true, role: 'secretary' },
  { name: 'JOTHEESHWARAN B', email: '2403717611421089@cit.edu.in', roll_number: '2403717611421089', hostel_name: null, room_number: null, phone_number: '8825893337', is_verified: true, is_active: true, role: 'joint_secretary' },
  { name: 'LAKSHA M', email: '2403717610522028@cit.edu.in', roll_number: '2403717610522028', hostel_name: null, room_number: null, phone_number: '7305545016', is_verified: true, is_active: true, role: 'joint_secretary' },
  { name: 'AMRITHAVARSHINI T', email: '2403717673822003@cit.edu.in', roll_number: '2403717673822003', hostel_name: null, room_number: null, phone_number: '7010875133', is_verified: true, is_active: true, role: 'joint_secretary' },
  { name: 'RUBAN S', email: '71762233039@cit.edu.in', roll_number: '71762233039', hostel_name: null, room_number: null, phone_number: '6374864548', is_verified: true, is_active: true, role: 'mess_rep' },
  { name: 'DHARANINATHAN B', email: '71762302010@cit.edu.in', roll_number: '2303717611421010', hostel_name: null, room_number: null, phone_number: '6382661213', is_verified: true, is_active: true, role: 'mess_rep' },
  { name: 'PRANISSHA B A', email: '71762303100@cit.edu.in', roll_number: '2303717610522098', hostel_name: null, room_number: null, phone_number: '9486724572', is_verified: true, is_active: true, role: 'mess_rep' },
  { name: 'MADHANKUMAR S', email: '71762306021@cit.edu.in', roll_number: '2303717620321021', hostel_name: null, room_number: null, phone_number: '8270049418', is_verified: true, is_active: true, role: 'mess_rep' },
  { name: 'GOWTHAM S', email: '2403717610321017@cit.edu.in', roll_number: '2403717610321017', hostel_name: null, room_number: null, phone_number: '9150986771', is_verified: true, is_active: true, role: 'mess_rep' },
  { name: 'VAISALI S', email: '2403717611422118@cit.edu.in', roll_number: '2403717611422118', hostel_name: null, room_number: null, phone_number: '9384728901', is_verified: true, is_active: true, role: 'mess_rep' },
  { name: 'MADHUMITHA P', email: '2403717610522029@cit.edu.in', roll_number: '2403717610522029', hostel_name: null, room_number: null, phone_number: '9150622657', is_verified: true, is_active: true, role: 'mess_rep' },
  { name: 'PRASANNA GOKULA KRISHNAN Y', email: '71762233033@cit.edu.in', roll_number: '71762233033', hostel_name: null, room_number: null, phone_number: '9597030494', is_verified: true, is_active: true, role: 'discipline_rep' },
  { name: 'MOHAN NIVASH P', email: '71762301034@cit.edu.in', roll_number: '2303717610321034', hostel_name: null, room_number: null, phone_number: '9976428000', is_verified: true, is_active: true, role: 'discipline_rep' },
  { name: 'GAYATHRIBALA M', email: '71762303008@cit.edu.in', roll_number: '2303717610522008', hostel_name: null, room_number: null, phone_number: '7092879846', is_verified: true, is_active: true, role: 'discipline_rep' },
  { name: 'CHANDRA ADITHYA A', email: '71762232006@cit.edu.in', roll_number: '71762232006', hostel_name: null, room_number: null, phone_number: '7418411221', is_verified: true, is_active: true, role: 'cleanliness_rep' },
  { name: 'VIVEKANANTHAN M', email: '71762306051@cit.edu.in', roll_number: '2303717620321051', hostel_name: null, room_number: null, phone_number: '9042599661', is_verified: true, is_active: true, role: 'cleanliness_rep' },
  { name: 'HARIBASKAR M', email: '71762301018@cit.edu.in', roll_number: '2303717610321018', hostel_name: null, room_number: null, phone_number: '8148001864', is_verified: true, is_active: true, role: 'maintenance_rep' }
];

async function run() {
  const supabaseAdmin = getSupabaseAdmin();
  console.log('Total records parsed from CSV:', rawData.length);

  const emails = rawData.map(r => r.email);
  const { data: existingStudents, error } = await supabaseAdmin
    .from('students')
    .select('email')
    .in('email', emails);

  if (error) {
    console.error('Error fetching existing students:', error);
    return;
  }

  const existingEmails = (existingStudents || []).map(s => s.email.toLowerCase());
  const duplicateRecords = rawData.filter(r => existingEmails.includes(r.email.toLowerCase()));
  const newRecords = rawData.filter(r => !existingEmails.includes(r.email.toLowerCase()));

  console.log('\n--- PRE-INSERT DIAGNOSTIC REPORT ---');
  console.log('1. Total CSV Records:', rawData.length);
  console.log('2. Duplicate Emails Found:', duplicateRecords.length);
  if (duplicateRecords.length > 0) {
    console.log('   Duplicates:', duplicateRecords.map(r => r.email));
  } else {
    console.log('   Duplicates: None');
  }
  console.log('3. New Records to Insert:', newRecords.length);
  console.log('4. Password Hashing Method: bcryptjs (bcrypt.hash with salt rounds = 10)');

  if (process.argv.includes('--execute')) {
    if (newRecords.length === 0) {
      console.log('\nNo new records to insert.');
      return;
    }

    console.log('\nHashing passwords and inserting new records...');
    const defaultHashedPassword = await bcrypt.hash('Student@123', 10);

    const insertPayload = newRecords.map(r => ({
      name: r.name,
      email: r.email,
      roll_number: r.roll_number,
      password: defaultHashedPassword,
      hostel_name: r.hostel_name,
      room_number: r.room_number,
      phone_number: r.phone_number,
      is_verified: true,
      is_active: true,
      role: r.role
    }));

    const { data: insertedData, error: insertError } = await supabaseAdmin
      .from('students')
      .insert(insertPayload)
      .select('id, name, email, roll_number, role, is_verified, is_active');

    if (insertError) {
      console.error('Insert failed:', insertError);
      return;
    }

    console.log('\n--- POST-INSERT VERIFICATION ---');
    console.log(`Successfully inserted ${insertedData.length} new records!`);
    console.table(insertedData);
  }
}

run();
