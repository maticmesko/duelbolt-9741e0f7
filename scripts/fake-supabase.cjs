// What the edge functions get instead of supabase-js inside scripts/fake-backend.cjs.
exports.createClient = () => __fakeDb;
