import express, { Application, Request, Response } from "express"
import mongoose, { model, Schema } from "mongoose"

const app:Application = express()
const port = 1087


app.use(express.json());


mongoose.connect("mongodb://localhost:27017/todo")
.then(() => {
    console.log("working db");
})
.catch((err:any) => {
    console.log("an error occured", err.message);
})

interface ITodo {
  id: number;
  title: string;
  data: string;
  startDate: string;
  endDate: string;
}

const todoSchema = new Schema<ITodo>({
    title:{type:String, required:true},
   data:{type:String, required:true},
   startDate:{type:String, required:true},
    endDate:{type:String, required:true}
})


const todos =  model<ITodo>("TodosDB", todoSchema)

app.get("/todo",async(req:Request, res:Response) =>{
    try{
        const getAllTodo = await todos.find()
        res.status(200).json({ message: "Gotten all todos successfully", getAllTodo});
    }catch(err:any) {
        res.status(500).json({messgae:"An error occcurred", err:err.message})
    }
})

app.get("/get-one/:id", async(req:Request, res:Response) => {

    try {
const getOneTodo = await todos.findById(req.params.id)
        if (!getOneTodo) {
          res.status(404).json({ message: "todo not found" });
        }
        res
          .status(200)
          .json({ message: "todo gotten succesfully",getOneTodo });
    } catch (err: any) {
      res.status(500).json({ messgae: "An error occcurred", err: err.message });
    }
})

app.post("/create-todo", async (req: Request, res: Response) => {
  try {
    const { title, data, startDate, endDate } = req.body;

    if (title && data && startDate && endDate) {
      const createTodo = await todos.create({
        title,
        data,
        startDate,
        endDate,
      });
      return res
        .status(201)
        .json({ message: "Todo created successfully", createTodo });
    } else {
      let theMessage = "Fill in all inputs";
      if (!title) theMessage = "Title is required";
      if (!data) theMessage = "Data is required";
      if (!startDate) theMessage = "StartDate is required";
      if (!endDate) theMessage = "EndDate is required";

      return res.status(400).json({ message: theMessage });
    }
  } catch (err: any) {
    res.status(500).json({ message: "An error occurred", error: err.message });
  }
});

app.patch("/update-todo/:id", async (req: Request, res: Response) => {
  try {
    const { title, data, endDate, startDate } = req.body as Partial<ITodo>;
    const updateTodo = await todos.findByIdAndUpdate(
      req.params.id,
      { title, data, endDate, startDate },
      { new: true }
    );

    if (!updateTodo) {
      return res.status(404).json({ message: "Todo not found" });
    }
    res.status(200).json({ message: "Todo updated sucessfully", updateTodo });
  } catch (err: any) {
    res.status(500).json({ message: "An error occurred", err: err.message });
  }
});


app.delete("/delete-Todo/:id", async (req: Request, res: Response) => {
  try {
    const findTodoToDelete = await todos.findByIdAndDelete(req.params.id);
    if (!findTodoToDelete) {
      return res.status(404).json({ message: "Todo not found" });
    }
    res.status(200).json({ message: "Todo delete sucessfully" });
  } catch (err: any) {
    res.status(500).json({ message: "An error occurred", err: err.message });
  }
});

app.delete("/delete-every", async (req: Request, res: Response) => {
  try {
    await todos.deleteMany();
    res.status(200).json({ message: "All Todos deletes sucessfully" });
  } catch (err: any) {
    res.status(500).json({ message: "An error occurred", err: err.message });
  }
});



app.listen(port, () => {
  console.log(`Server is listening to http://localhost:${port}`);
});