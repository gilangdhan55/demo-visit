import BaseController from "./baseController.js";
import {generateDemoCode, isValidDate} from "../helper/app-helper.js";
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
        if(!req.body || Object.keys(req.body).length === 0) {
            return this.sendError(res, "Invalid request body");
        }
        const demoPost = req.body.demo_post; 
        if(!demoPost.pic_sales || !demoPost.demo_date) return this.sendError(res, "PIC Sales and Demo Date is required");
        // if(!demoPost || Object.keys(demoPost).length === 0) return this.sendError(res, "Invalid request body");
        const code = await generateDemoCode(demoPost.pic_sales, demoPost.demo_date);
        const data = {...demoPost, code};

        const insertDemoVisit = await MyModel.insertDemoVisit(data);
      
        if(!insertDemoVisit) {
            return this.sendError(res, "Failed to insert demo visit");
        }
        
        const category = req.body.category;
        if(category){
            const dataCategory = []
            for(const [key, cat]  of Object.entries(category)){   
                if(typeof cat.category_series === 'undefined' || cat.category_series === null || cat.category_series === ''){
                    const deleteDemoVisit = await MyModel.deleteDemoVisit(insertDemoVisit.id, insertDemoVisit.code);
                    if(deleteDemoVisit) console.log(`[deleteDemoVisit] ${insertDemoVisit.code} has been deleted`);
                    else console.log(`[deleteDemoVisit] ${insertDemoVisit.code} failed to delete`);
                    return this.sendError(res, `row ${key} category series is required`, 400);
                  
                }
                dataCategory.push({...cat, code_demo_visit: insertDemoVisit.code});
            }
            if(dataCategory.length > 0 && dataCategory.length === category.length){
                const insertDemoVisitCategory = await MyModel.insertDemoVisitCategory(dataCategory); 
                if(!insertDemoVisitCategory.status) {
                    const deleteDemoVisit = await MyModel.deleteDemoVisit(insertDemoVisit.id, insertDemoVisit.code);
                    if(deleteDemoVisit) console.log(`[deleteDemoVisit] ${insertDemoVisit.code} has been deleted`);
                    else console.log(`[deleteDemoVisit] ${insertDemoVisit.code} failed to delete`);
                    await MyModel.deleteDemoVisitCategory(insertDemoVisit.code); 
                    return this.sendError(res, insertDemoVisitCategory.message, 400);
                } 
            }else{
                const deleteDemoVisit = await MyModel.deleteDemoVisit(insertDemoVisit.id, insertDemoVisit.code);
                if(deleteDemoVisit) console.log(`[deleteDemoVisit] ${insertDemoVisit.code} has been deleted`);
                else console.log(`[deleteDemoVisit] ${insertDemoVisit.code} failed to delete`);
                return this.sendError(res, "Invalid request body category", 400);
            }
        }

        if(req.body.competitor && req.body.competitor.length > 0){ 
            const reqCompetitor = req.body.competitor
            const dataCompetitor = []
            for(const [key, cat]  of Object.entries(reqCompetitor)){   
                if(typeof cat.competitor_brand === 'undefined' || cat.competitor_brand === null || cat.competitor_brand === ''){
                    const deleteDemoVisit = await MyModel.deleteDemoVisit(insertDemoVisit.id, insertDemoVisit.code);
                    if(deleteDemoVisit) console.log(`[deleteDemoVisit] ${insertDemoVisit.code} has been deleted`);
                    else console.log(`[deleteDemoVisit] ${insertDemoVisit.code} failed to delete`);
                    if(category.length > 0) await MyModel.deleteDemoVisitCategory(insertDemoVisit.code);
                    return this.sendError(res, `row ${key} competitor brand is required`, 400); 
                } 
                dataCompetitor.push({...cat, code_demo_visit: insertDemoVisit.code, competitor_value: JSON.stringify(cat.competitor_value)});
            }
            if(dataCompetitor.length > 0 && dataCompetitor.length === reqCompetitor.length){
                const insertDemoCompetitor = await MyModel.insertDemoCompetitor(dataCompetitor);
                if(!insertDemoCompetitor.status) {
                    const deleteDemoVisit = await MyModel.deleteDemoVisit(insertDemoVisit.id, insertDemoVisit.code);
                    if(deleteDemoVisit) console.log(`[deleteDemoVisit] ${insertDemoVisit.code} has been deleted`);
                    else console.log(`[deleteDemoVisit] ${insertDemoVisit.code} failed to delete`);
                    if(category.length > 0) await MyModel.deleteDemoVisitCategory(insertDemoVisit.code);
                    if(dataCompetitor.length > 0) await MyModel.deleteDemoCompetitor(insertDemoVisit.code);
                    return this.sendError(res, insertDemoCompetitor.message, 400);
                }
            }else{
                const deleteDemoVisit = await MyModel.deleteDemoVisit(insertDemoVisit.id, insertDemoVisit.code);
                if(deleteDemoVisit) console.log(`[deleteDemoVisit] ${insertDemoVisit.code} has been deleted`);
                else console.log(`[deleteDemoVisit] ${insertDemoVisit.code} failed to delete`);
                if(category.length > 0) await MyModel.deleteDemoVisitCategory(insertDemoVisit.code);
                return this.sendError(res, "Invalid request body competitor", 400);
            }
        } 
        this.sendResponse(res, {message: "Berhasil menambahkan data demo visit", data: {
            code: insertDemoVisit.code, 
            customer_outlet: demoPost.customer_outlet, 
            customer_channel: demoPost.customer_channel,
            demo_date: demoPost.demo_date
        }}); 
    }

    async getDemoVisit(req, res) { 
        if(!req.params.id) {
            return this.sendError(res, "Request not valid", 400);
        }
        const dateChoose = req.params.id; 
        
        //check apakah valid tanggal dateChoose 
        if(!isValidDate(dateChoose)) {
            return this.sendError(res, "Request not valid", 400);
        }
        const demoVisit = await MyModel.getDemoVisit(dateChoose); 
        
        this.sendResponse(res, demoVisit);
    }
    
    async getDemoVisitDetail(req, res) { 
        if(!req.params.id || !req.body || typeof req.body === 'undefined') return this.sendError(res, "Request not valid", 400);
        // this.sendError(res, "Request not valid", 400);
        const dateChoose = req.params.id; 
        const code = req.body.code; 
        
        if(!isValidDate(dateChoose)) return this.sendError(res, "Request not valid", 400);
        const demoVisit = await MyModel.getDemoVisit(dateChoose, code); 
        
        if(demoVisit.length === 0) return this.sendError(res, "Data not found", 400);
        let data = {...demoVisit[0]}
        
        const category = await MyModel.getDemoVisitCategory(code);
        if(category.length > 0) data = {...data, category};

        const competitor = await MyModel.getDemoVisitCompetitor(code);
        if(competitor.length > 0) {
            let newData = [];
            for(const comp of competitor){
                newData.push({...comp, competitor_value: JSON.parse(comp.competitor_value)});
            }
            data = {...data, competitor: newData};
        }
        this.sendResponse(res, data);
         
    }
  
}
 
export default coreController;