import React from "react";
import { createStackNavigator } from "@react-navigation/stack";
import { MainStackParamList } from "../types";
import TabNavigator from "./TabNavigator";
import CreateInvoiceScreen from "../screens/main/CreateInvoiceScreen";
import InvoiceDetailScreen from "../screens/main/InvoiceDetailScreen";
import PrintInvoiceScreen from "../screens/main/PrintInvoiceScreen";
import CustomerDetailScreen from "../screens/main/CustomerDetailScreen";
import AddCustomerScreen from "../screens/main/AddCustomerScreen";
import AddProductScreen from "../screens/main/AddProductScreen";
import ReportsScreen from "../screens/main/ReportsScreen";
import PaymentsScreen from "../screens/main/PaymentsScreen";

const Stack = createStackNavigator<MainStackParamList>();

export default function MainNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: "transparent" },
        presentation: "card",
      }}
    >
      <Stack.Screen name="TabNavigator" component={TabNavigator} />
      <Stack.Screen
        name="CreateInvoice"
        component={CreateInvoiceScreen}
        options={{ presentation: "modal" }}
      />
      <Stack.Screen name="InvoiceDetail" component={InvoiceDetailScreen} />
      <Stack.Screen name="PrintInvoice" component={PrintInvoiceScreen} />
      <Stack.Screen name="CustomerDetail" component={CustomerDetailScreen} />
      <Stack.Screen
        name="AddCustomer"
        component={AddCustomerScreen}
        options={{ presentation: "modal" }}
      />
      <Stack.Screen
        name="AddProduct"
        component={AddProductScreen}
        options={{ presentation: "modal" }}
      />
      <Stack.Screen name="Reports" component={ReportsScreen} />
      <Stack.Screen name="Payments" component={PaymentsScreen} />
    </Stack.Navigator>
  );
}
