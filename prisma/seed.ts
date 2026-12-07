import UserRoles from "../src/entities/UserRoles";
import { hashPassword } from "../src/utils/hash";
import prismaClient from "../src/utils/prismaClient";

const seedHospitals = async () => {
    const hospitals = [
        {
            name: "Civil Service Hospital Of Nepal",
            address: "Minbhawan Marg, Kathmandu 44600",
            latitude: "27.68679912487445",
            longitude: "85.33892733145558"
        },
        {
            name: "Norvic International Hospital",
            address: "Kathmandu 44617",
            latitude: "27.689946728213688",
            longitude: "85.31893535419051",
        },
        // Add more hospital entries as needed
    ];

    for (const hospital of hospitals) {
        await prismaClient.hospitals.create({
            data: hospital,
        });
    }
};

const seedSuperAdmin = async () => {
    const superAdmin = {
        fullName: "Doruk Wgl",
        username: "doruk",
        email: "dorukwgl@gmail.com",
        password: await hashPassword("~"), // assuming hashPassword is a utility function
        userRole: UserRoles.SuperAdmin,
    };

    await prismaClient.users.create({
        data: { ...superAdmin, gender: "Male" },
    });
};

const seedDatabase = async () => {
    await seedHospitals();
    await seedSuperAdmin();
};

seedDatabase()
    .then(() => {
        console.log("Database seeded successfully");
        prismaClient.$disconnect();
    })
    .catch((e) => {
        console.error("Error seeding database:", e);
        prismaClient.$disconnect();
    });

