class BaseController {
    constructor() {
        console.log("Base Controller");
    }

    sendResponse(res, data, message = 'Success', status = true) {
        return res.status(200).json({
            message,
            data,
            status
        });
    }

    sendError(res, error, statusCode = 400, data = []) {
        const response = {
            message: error,
            status: false
        };

        if (data && data.length !== 0) {
            response.data = data;
        }

        return res.status(statusCode).json(response);
    }

    sendView(res, data, view) {
        return res.render(view, data);
    }
}

export default BaseController;
