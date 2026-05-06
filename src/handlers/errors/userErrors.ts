class UserErrors extends Error{
    constructor(message?:string){
        super(`${message} : not a user, or wrong credetials`)
    }
}
export default UserErrors