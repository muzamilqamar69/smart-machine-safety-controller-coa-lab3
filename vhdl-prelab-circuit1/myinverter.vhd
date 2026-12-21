-- ============================================================
-- Computer Organization & Architecture Lab - Lab # 3
-- Creating your own library + 1-bit ALU implementation
-- Muhammad Muzamil Qamar | FA23-BCS-287 | Section C
-- ============================================================

library IEEE;
use IEEE.STD_LOGIC_1164.ALL;

entity myinverter is
    Port ( inv_in  : in  STD_LOGIC;
           inv_out : out STD_LOGIC);
end myinverter;

architecture bhv of myinverter is
begin
    inv_out <= not inv_in;
end bhv;
