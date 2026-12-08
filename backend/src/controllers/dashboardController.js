import { dashboardModel } from '../models/dashboardModel.js';

export const dashboardController = {
  async getOverview(req, res, next) {
    try {
      const data = await dashboardModel.getStats();
      return res.status(200).json({
        success: true,
        data
      });
    } catch (err) {
      next(err);
    }
  }
};
