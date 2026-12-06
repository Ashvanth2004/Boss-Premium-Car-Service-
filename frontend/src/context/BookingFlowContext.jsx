import { createContext, useContext, useState } from 'react';

const BookingFlowContext = createContext(null);

const initialState = {
  vehicleNumber: '',
  vehicleExists: false,
  vehicle: {
    vehicleType: 'CAR',
    brand: '',
    model: '',
    manufactureYear: '',
    color: '',
    customerName: '',
    customerContact: '',
  },
  selectedServices: [],
  latestConfirmation: null,
};

export function BookingFlowProvider({ children }) {
  const [flowState, setFlowState] = useState(initialState);

  const setLookupResult = ({ vehicleNumber, exists, vehicle }) => {
    setFlowState((prev) => ({
      ...prev,
      vehicleNumber,
      vehicleExists: exists,
      vehicle: exists && vehicle
        ? {
            vehicleType: vehicle.vehicleType,
            brand: vehicle.brand || '',
            model: vehicle.model || '',
            manufactureYear: vehicle.manufactureYear || '',
            color: vehicle.color || '',
            customerName: vehicle.customerName || '',
            customerContact: vehicle.customerContact || '',
          }
        : {
            ...initialState.vehicle,
          },
      selectedServices: [],
    }));
  };

  const updateVehicleDetails = (vehicle) => {
    setFlowState((prev) => ({
      ...prev,
      vehicle: { ...prev.vehicle, ...vehicle },
    }));
  };

  const setSelectedServices = (services) => {
    setFlowState((prev) => ({
      ...prev,
      selectedServices: services,
    }));
  };

  const setLatestConfirmation = (booking) => {
    setFlowState((prev) => ({
      ...prev,
      latestConfirmation: booking,
    }));
  };

  const resetFlow = () => setFlowState(initialState);

  return (
    <BookingFlowContext.Provider
      value={{
        flowState,
        setLookupResult,
        updateVehicleDetails,
        setSelectedServices,
        setLatestConfirmation,
        resetFlow,
      }}
    >
      {children}
    </BookingFlowContext.Provider>
  );
}

export function useBookingFlow() {
  const ctx = useContext(BookingFlowContext);
  if (!ctx) throw new Error('useBookingFlow must be used within BookingFlowProvider');
  return ctx;
}
