class BridgeError extends Error{
    constructor(
        item:string,
    ){
        super(`bad request. ${item} does not exist`)
    }
}

export default BridgeError