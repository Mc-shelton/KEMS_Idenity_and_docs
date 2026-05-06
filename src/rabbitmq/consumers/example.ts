import { registerRpcConsumer } from "..";
import type { ConsumeMessage } from 'amqplib';
import { userRepository } from "../../handlers/repositories";
import { userService } from "../../handlers/services";
import { prismaClient } from "../../prisma";

export async function getUsersConsumer() {
    const queue = 'user_by_id';

    await registerRpcConsumer(queue, async (msg: ConsumeMessage) => {
        const m = JSON.parse(msg.content.toString());
        const user = await userService.getUser(m);
        return JSON.stringify(user);
    });
}

export async function getBulkUsers() {
    const queue = 'user_by_bulk';

    await registerRpcConsumer(queue, async (msg: ConsumeMessage) => {
        const m = JSON.parse(msg.content.toString());
        const user = await prismaClient.user.findMany({
            where: {
                email: {
                    in: m,
                },
            },
        });
        return JSON.stringify(user);
    });
}
export async function getBulkUsersById() {
    const queue = 'user_by_bulk_by_id';

    await registerRpcConsumer(queue, async (msg: ConsumeMessage) => {
        const m = JSON.parse(msg.content.toString());
        const user = await prismaClient.user.findMany({
            where: {
                id: {
                    in: m,
                },
            },
        });
        return JSON.stringify(user);
    });
}
export async function getApprovalMails() {
    const queue = 'app_by_id';

    await registerRpcConsumer(queue, async () => {
        const user = await userRepository.getFinanceUsers();
        return JSON.stringify(user);
    });
}
