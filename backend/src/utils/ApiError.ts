
// steps : first inherit with extend keyowrd and create class
// 1. declare properties
// 2.recieve values through constructor
// 3. call super(message)
//4. assign the properties using this keyword
//
class ApiError extends Error {

    statusCode:number;
    isOperational:boolean;

constructor(statusCode:number , message:string)
{
    super(message)
this.name = "ApiError";

this.statusCode = statusCode
this.isOperational = true

}}

export default ApiError


