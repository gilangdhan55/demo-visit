import BaseController from "./baseController.js";
import {generateDemoCode} from "../helper/app-helper.js";
import MyModel from "../model/myModel.js";

class coreController extends BaseController {

    constructor() {
        super();
    }

    static instance = null;

    static getInstance() {
        if (!coreController.instance) {
            coreController.instance = new coreController();
        }
        return coreController.instance;
    }

    async saveDemo(req, res) {
        if(!req.body || Object.keys(req.body).length === 0) return this.sendError(res, "Invalid request body");
        const demoPost = req.body.demo_post; 
       
        if(!demoPost || Object.keys(demoPost).length === 0) return this.sendError(res, "Invalid request body");
       
        const data = {...demoPost, code: generateDemoCode(demoPost.pic_sales, demoPost.demo_date)};

        const insertDemoVisit = await MyModel.insertDemoVisit(data);
        console.log(insertDemoVisit)
        if(!insertDemoVisit) return this.sendError(res, "Failed to insert demo visit");
        
        const category = req.body.category;
        if(category){
            const dataCategory = []
            for(const [key, cat]  of Object.entries(category)){ 
                if(!cat.category_series){
                    const deleteDemoVisit = await MyModel.deleteDemoVisit(insertDemoVisit.id, insertDemoVisit.code);
                    this.sendError(res, `row ${key} category series is required`, 400);
                    return;
                }
                dataCategory.push({...cat, code_demo_visit: insertDemoVisit.code});
            }
            if(dataCategory.length > 0){
                const insertDemoVisitCategory = await MyModel.insertDemoVisitCategory(dataCategory);
                if(!insertDemoVisitCategory) return this.sendError(res, "Failed to insert demo visit category");
            }
        }
        
        this.sendResponse(res, category);
    }
  
}
 
export default coreController;