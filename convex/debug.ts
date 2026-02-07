import { query } from "./_generated/server";

export const checkDb = query({
    handler: async (ctx) => {
        const users = await ctx.db.query("users").collect();
        const profiles = await ctx.db.query("profiles").collect();

        return {
            totalUsers: users.length,
            userList: users.map(u => ({
                username: u.username,
                name: u.name,
                hasProfile: profiles.some(p => p.userId === u._id)
            })),
            totalProfiles: profiles.length,
        };
    },
});
