import models from '../models/index.js';

const { Service } = models;

export const createService = async (req, res) => {
    try {
        const { name, description, base_price, duration_minutes } = req.body;

        const service = await Service.create({
            name,
            description,
            base_price,
            duration_minutes
        });

        res.status(201).json({
            message: "Service created successfully",
            service
        });
    } catch (error) {
        res.status(400).json({
            message: "Failed to create service",
            error: error.message
        });
    }
};

export const getAllServices = async (req, res) => {
    try {
        const services = await Service.findAll();
        res.status(200).json(services);
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch services",
            error: error.message
        });
    }
};

export const updateService = async (req, res) => {
    try {
        const { id } = req.params;
        const service = await Service.findByPk(id);

        if (!service) {
            return res.status(404).json({ message: "Service not found" });
        }

        await service.update(req.body);
        res.status(200).json({
            message: "Service updated successfully",
            service
        });
    } catch (error) {
        res.status(400).json({
            message: "Failed to update service",
            error: error.message
        });
    }
};

export const deleteService = async (req, res) => {
    try {
        const { id } = req.params;
        const service = await Service.findByPk(id);

        if (!service) {
            return res.status(404).json({ message: "Service not found" });
        }

        await service.destroy();
        res.status(200).json({ message: "Service deleted successfully" });
    } catch (error) {
        res.status(500).json({
            message: "Failed to delete service",
            error: error.message
        });
    }
};
