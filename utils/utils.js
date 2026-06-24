/**
 * @param {*} error 
 * @returns message - string
 * 
 * This function was taken from the youtube channel: Alex Rusin
 * From the video: The ABSOLUTE BEST Way to Handle Errors in EXPRESS JS
 * link: https://www.youtube.com/watch?v=EUYnERcOGpA
 */
const getErrorMessage = (error) => {
    if (error instanceof Error) {
        return error.message;
    }

    if (error && typeof error === "object" && "message" in error) {
        return String(error.message);
    }

    if (typeof error === "string") {
        return error;
    }

    return "An error occurred";
}
module.exports.getErrorMessage = getErrorMessage