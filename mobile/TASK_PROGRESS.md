# Trainer App Implementation Plan

## Requirements
- Trainers should NOT be able to create clients (admin creates clients and assigns trainers)
- Trainers can only see their assigned clients (members where `assignedTrainer` = trainer's ID)
- Trainers can only: assign diets, assign workouts, chat, view progress for their assigned clients

## Tasks

### Backend Changes (Already Done - Member model has assignedTrainer, getMembers filters by trainer)
- [x] Member model has `assignedTrainer` field
- [x] getMembers endpoint filters by trainer when role is "Trainer"

### Mobile App Changes

#### 1. Update Client Model
- [x] Add `trainerId` field to ClientModel
- [x] Update fromJson to parse trainerId

#### 2. Update Client Service
- [x] Remove `addClient` method (trainers can't add clients)
- [x] Update `getClients` to use trainer-specific endpoint or filter by trainer

#### 3. Update Client List Screen
- [x] Remove FloatingActionButton for adding clients
- [x] Remove delete functionality (trainers can't delete clients)
- [x] Remove edit functionality from popup menu
- [x] Show trainer name/badge on client cards

#### 4. Update Add Client Screen
- [x] Remove or disable (trainers shouldn't access this) - Not needed since no route to it

#### 5. Update Diet Screens
- [x] Ensure diets can only be created for assigned clients
- [x] Filter client list to show only assigned clients when creating diet

#### 6. Update Workout Screens
- [x] Ensure workouts can only be created for assigned clients
- [x] Filter client list to show only assigned clients when creating workout

#### 7. Update Progress Screens
- [x] Ensure progress can only be viewed/added for assigned clients
- [x] Filter client list to show only assigned clients

#### 8. Update Chat Screen
- [x] Ensure chat only works with assigned clients
- [x] Filter client list to show only assigned clients

#### 9. Update Dashboard
- [x] Ensure stats only show assigned clients' data (backend handles this)
- [x] Remove "Add Client" quick action button (trainers shouldn't add clients)
- [x] Ensure quick actions navigate to filtered lists (Clients, Workouts, Diet, Progress)

#### 10. Navigation/Routes
- [x] Ensure proper routing without add client option