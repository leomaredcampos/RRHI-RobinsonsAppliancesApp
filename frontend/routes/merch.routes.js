import MerchLayout from "../src/components/modules/Merch/MerchLayout";

export default function merchRoutes({ userInfo, navigateTo, onLogout }) {
  return (
    <MerchLayout
      userInfo={userInfo}
      onReturn={() => navigateTo("bodyform", "Module")}
      onLogout={onLogout}
    />
  );
}
