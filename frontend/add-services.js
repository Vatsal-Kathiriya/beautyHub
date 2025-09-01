const addServices = async () => {
  const services = [
    {
      name: "Basic",
      description: "Hair Cut, Shaving, Face Mask",
      price: 29,
      duration: "30 mins"
    },
    {
      name: "Standard",
      description: "Hair Cut, Spa Facial, Massage Therapy",
      price: 59,
      duration: "60 mins"
    },
    {
      name: "Premium",
      description: "Full Spa Package, Manicure & Pedicure, Sauna Bath",
      price: 99,
      duration: "120 mins"
    }
  ];

  try {
    console.log('Adding services to database...');

    for (const service of services) {
      const response = await fetch('http://localhost:3001/api/services', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(service),
      });

      if (response.ok) {
        const result = await response.json();
        console.log(`✅ Added service: ${service.name} - $${service.price}`);
      } else {
        const error = await response.json();
        console.log(`❌ Failed to add ${service.name}:`, error.message);
      }
    }

    console.log('Service addition complete!');
  } catch (error) {
    console.error('Error adding services:', error);
  }
};

// Run the function
addServices();
