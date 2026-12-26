const mongoose = require('mongoose')
const taskModal = require('../models/taskModal')
const redis = require('../db/redis')



//create task 
const createtask = async (req, res) => {
  try {
    const { title, note, date, month, subject } = req.body
    if (!title || !note || !date || !month || !subject) {
      return res.status(400).json({ message: "All fields are required" })
    }

    const task = await taskModal.create({
      title, note, date, month, subject,
      studentId: req.user.id
    })

    await redis.del(`task:stats:${req.user.id}`)
    res.status(201).json({ message: "Task Added Successfully", task })
  } catch (err) {
    console.error("createtask error:", err);
    res.status(500).json({ message: "Internal server error" })
  }
}


//get task
const getTask = async (req, res) => {
  try {
    const task = await taskModal.find({ studentId: req.user.id }).sort({ createdAt: -1 }).lean();
    res.status(200).json({ message: "Get all task", task })
  } catch (err) {
    console.error("getTask error:", err);
    res.status(500).json({ message: "Internal server error" })
  }
}

const getTaskStats = async(req,res)=> {
  try{
    const cacheKey = `task:stats:${req.user.id}`
    const cached = await redis.get(cacheKey)
    if (cached) {
      return res.status(200).json(JSON.parse(cached))
    }

     const taskStats = await taskModal.aggregate([
      {
       $match:{
         studentId: new mongoose.Types.ObjectId(req.user.id)
       }
    },
    {
      $group:{
        _id:null,
        completedTask:{$sum:{$cond:["$isCompleted",1,0]}},
        upComingTask:{$sum:{$cond:["$isCompleted",0,1]}}
      }
    },
    {
      $project:{
        _id:0,
        completedTask:1,
        upComingTask:1,
        totalTasks:{
          $add: ["$completedTask", "$upComingTask"]
        }

      }
    }

  ])
  const stats = taskStats[0] || { completedTask: 0, upComingTask: 0, totalTasks: 0 };
  const responseData = {
    message:"Get Task Stats",
     taskStats: stats,
  }
  await redis.set(cacheKey, JSON.stringify(responseData), "EX", 300)
  res.status(200).json(responseData)
  }
  catch(err){
    console.error("getTaskStats error:", err);
    res.status(500).json({
      message:"Internal Server Error"
    })
  }
}

//update task
const updateTask = async (req, res) => {
  try {
    const { taskId } = req.params
    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      return res.status(400).json({ message: "Invalid taskId" })
    }
    const task = await taskModal.findOne({ _id: taskId, studentId: req.user.id })

    if (!task) {
      return res.status(404).json({ message: "Task not found" })
    }

    task.isCompleted = !task.isCompleted
    await task.save()
    await redis.del(`task:stats:${req.user.id}`)

    res.status(200).json({ message: "Task updated successfully", task })
  } catch (err) {
    console.log(err)
    res.status(500).json({ message: "Internal server error" })
  }
}


//delete Task
const deleteTask = async (req, res) => {
  try {
    const { taskId } = req.params
    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      return res.status(400).json({ message: "Invalid taskId" })
    }
    const task = await taskModal.findOne({ _id: taskId, studentId: req.user.id })

    if (!task) {
      return res.status(404).json({ message: "Task not found" })
    }

    await task.deleteOne()
    await redis.del(`task:stats:${req.user.id}`)
    res.status(200).json({ message: "Task deleted successfully" })
  } catch (err) {
    res.status(500).json({ message: "Internal server error" })
  }
}

module.exports = { createtask, getTask,getTaskStats, updateTask, deleteTask }