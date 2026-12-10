import Navbar from "../sections/Navbar";
import HomeHero from "../sections/home/HomeHero";
import PlanCards from "../sections/home/PlanCards";
import { RideSmarter, RiderTypes } from "../sections/home/HomeAbout";
import { useHomeMotion } from "../sections/home/useHomeMotion";
import "../sections/home/home.css";
import { ScooterSpotlight, BenefitTiles, HomeSteps } from "../sections/home/ScooterSpotlight";
import { RiderQuote, HomeFaq, PartnerBand, HomeFooter } from "../sections/home/HomeClosing";
import { useEffect, useContext, useRef } from "react";
import { ProductContext } from "../contexts/ProductContext";
import { UserContext } from "../contexts/UserContext";

// Direction A: plan-first homepage for a one-model, one-hub franchise site.
const Home = () => {
    const { setSelectedProduct } = useContext(ProductContext);
    const { fetchNotificationsCount, isAuthenticated } = useContext(UserContext);
    const rootRef = useRef(null);
    useHomeMotion(rootRef);

    useEffect(() => {
        sessionStorage.removeItem('selectedProduct');
        setSelectedProduct(null);
    }, []);

    // Fetch notifications count when home page loads
    useEffect(() => {
        if (isAuthenticated) {
            fetchNotificationsCount();
        }
    }, [isAuthenticated, fetchNotificationsCount]);

    return (
        <div ref={rootRef} className="home-a w-full overflow-x-hidden overflow-y-auto bg-white text-[#1c1a22]">
            <Navbar contained />
            <HomeHero />
            <RideSmarter />
            <PlanCards />
            <ScooterSpotlight />
            <BenefitTiles />
            <RiderTypes />
            <HomeSteps />
            <RiderQuote />
            <HomeFaq />
            <PartnerBand />
            <HomeFooter />
        </div>
    )
}

export default Home;
