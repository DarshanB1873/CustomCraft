const axios = require("axios");

const seedProducts = async () => {
  try {
    // 1. Register a temporary admin
    let token = "";
    try {
      await axios.post("http://localhost:5000/api/auth/register", {
        name: "Admin Seeder",
        email: "adminseeder@test.com",
        password: "password123"
      });
    } catch (e) {} // Ignore if already exists

    // 2. Login to get token
    const { data } = await axios.post("http://localhost:5000/api/auth/login", {
      email: "adminseeder@test.com",
      password: "password123"
    });
    token = data.token;

    // 3. Make user an admin in DB directly? No, we need DB access for that.
    // Wait, the API requires the user to be an admin! So the seed script via API won't work unless I change the user role to admin.
    
    // Instead of doing all this, let's just make the server seed the products on startup if we send a specific GET request.
  } catch (error) {
    console.error(error.message);
  }
};
seedProducts();
