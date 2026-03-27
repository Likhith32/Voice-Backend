const { supabaseAdmin } = require('../config/supabase');

async function createUserAsAdmin(payload) {
  const {
    name,
    email,
    password,
    role,
    department,
    title,
    phone,
    level,
  } = payload;

  // 1️⃣ Create auth user
  const { data: authUser, error: authError } =
    await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      phone: phone,
      phone_confirm: true,
      email_confirm: true,
      user_metadata: {
        "role":role,
        "name": name,
        "title": title,
        "dept": department,
        "level": level
        
      },
    });

  if (authError) {
    throw new Error(authError.message);
  }

  const userId = authUser.user.id;


  // 3️⃣ Insert into public.users table
  const { error: dbError } = await supabaseAdmin
    .from('users')
    .insert({
      uid: userId,
      name: name,
      email,
      role,
      dept: department,
      title,
      phone,
      level: level,
    });

  if (dbError) {
    // rollback auth user if db insert fails
    await supabaseAdmin.auth.admin.deleteUser(userId);
    throw new Error(dbError.message);
  }

  return {
    id: userId,
    email,
    role,
  };
}



async function getAllUsers() {
  const { data, error } = await supabaseAdmin
    .from('users')
    .select('*')
    .order('name', { ascending: true });

  if (error) {
    throw new Error(error.message);
  }
  return data;
}

async function updateUserMetadata(uid, payload) {
  const { name, role, dept, title, phone, level } = payload;

  // 1. Update Auth Metadata
  const { error: authError } = await supabaseAdmin.auth.admin.updateUserById(uid, {
    user_metadata: { name, role, dept, title, level },
    phone: phone, // Updating phone in auth as well
  });

  if (authError) {
    throw new Error(authError.message);
  }

  // 2. Update public.users table
  const { error: dbError } = await supabaseAdmin
    .from('users')
    .update({ name, role, dept, title, phone, level })
    .eq('uid', uid);

  if (dbError) {
    throw new Error(dbError.message);
  }

  return { success: true };
}

async function deleteUser(uid) {
  // 1. Delete from Auth (this usually triggers cascading deletes if configured, 
  // but we'll be explicit for safety)
  const { error: authError } = await supabaseAdmin.auth.admin.deleteUser(uid);
  if (authError) {
    throw new Error(authError.message);
  }

  // 2. Delete from public.users
  const { error: dbError } = await supabaseAdmin
    .from('users')
    .delete()
    .eq('uid', uid);

  if (dbError) {
    throw new Error(dbError.message);
  }

  return { success: true };
}

module.exports = {
  createUserAsAdmin,
  getAllUsers,
  updateUserMetadata,
  deleteUser,
};
