class IResourceExists extends Error{
    constructor(
        id:string
    ){
        super(`Resource ${id} already assigned/exists`)
    }
}

export default IResourceExists