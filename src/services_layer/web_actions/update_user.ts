import { User } from "@prisma/client"
import { userService } from "../../handlers/services"
import { tenK } from "../base"

const updateByTenkDetails = async (us:User):Promise<User> => {
    const user = (await tenK.getPusher('users')).data.find((l: any) => l.email == us.email)
    if (!user) return us
    let image = user.thumbnail
    return await userService.updateUserImage(us.id, image)

}

export default updateByTenkDetails