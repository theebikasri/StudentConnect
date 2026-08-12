// This file handles the connection to Supabase (PostgreSQL database)

const { createClient } = require("@supabase/supabase-js");
require("dotenv").config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY || supabaseKey;

console.log("Supabase URL:", supabaseUrl ? "✓ Found" : "✗ Missing");
console.log("Supabase Key:", supabaseKey ? "✓ Found" : "✗ Missing");
console.log("Supabase Service Key:", process.env.SUPABASE_SERVICE_ROLE_KEY ? "✓ Found (Admin Enabled)" : "⚠️ Missing (Using Anon Key)");

const supabase = createClient(supabaseUrl || "", supabaseKey || "");

const supabaseAdmin = createClient(supabaseUrl || "", supabaseServiceKey || "", {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

// Functions to get Supabase clients
const getSupabase = () => supabase;
const getSupabaseAdmin = () => supabaseAdmin;

const connectDB = async () => {
  if (!supabaseUrl || !supabaseKey) {
    console.error("❌ Missing Supabase credentials in .env file");
    return;
  }
  console.log("✅ Supabase Client Initialized");
};

module.exports = { supabase, supabaseAdmin, getSupabase, getSupabaseAdmin, connectDB };
