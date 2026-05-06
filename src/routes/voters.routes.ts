import express from 'express';
import { requestVoters } from '../handlers/controllers/voters.controllers';

const votersRouter = express.Router();

votersRouter.post('/test_request', requestVoters);

export default votersRouter;
