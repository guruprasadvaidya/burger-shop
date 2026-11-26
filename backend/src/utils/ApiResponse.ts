const createApiResponse = <T> (message:string,  data:T) => {

return {
    "success":true,
    "message":message,
    "data": data
}

}

export default createApiResponse;